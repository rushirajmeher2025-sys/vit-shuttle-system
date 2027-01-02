require('dotenv').config();
const WebSocket = require('ws');
const http = require('http');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.SUPABASE_URL || 'https://YOUR_SUPABASE_URL.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(supabaseUrl, supabaseKey);
const writer=process.env.SUPABASE_SECRET_KEY?createClient(supabaseUrl,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}}):null;

// Security constants
const ADMIN_API_KEY = process.env.ADMIN_KEY;

const CAMPUS_GEOFENCE = {
    minLat: 12.9400,
    maxLat: 13.0100,
    minLng: 79.1300,
    maxLng: 79.2100
};

// Security helper: string sanitization to prevent XSS / injection
function sanitizeString(str, maxLen = 200) {
    if (typeof str !== 'string') return '';
    return str
        .trim()
        .slice(0, maxLen)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Input validation helpers
function isValidCoord(lat, lng) {
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
        return false;
    }
    return lat >= CAMPUS_GEOFENCE.minLat && lat <= CAMPUS_GEOFENCE.maxLat &&
           lng >= CAMPUS_GEOFENCE.minLng && lng <= CAMPUS_GEOFENCE.maxLng;
}

function isValidSpeed(speed) {
    return typeof speed === 'number' && !isNaN(speed) && speed >= 0 && speed <= 65;
}

// Admin API authentication check
function checkAdminAuth(req) {
    const headerKey = req.headers['x-admin-key'];
    const authHeader = req.headers['authorization'];
    const bearerKey = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    return !!ADMIN_API_KEY && (headerKey || bearerKey) === ADMIN_API_KEY;
}

// State for 5-minute batch logging
let activeShuttlePositions = {};
const {createApi,buses}=require('./wayline');
const drivers=new Map();
const {fresh,validFix,prediction}=require('./routes');
const audit=[];
function logShift(action,bus){
 audit.unshift({id:require('node:crypto').randomUUID(),time:new Date().toISOString(),action,detail:bus});
 audit.splice(100);
}
function disruptions(){
 return recentIncidents.filter(r=>Date.now()-Date.parse(r.timestamp)<r.delayMinutes*60000)
   .map(({shuttleId,delayMinutes,timestamp})=>({shuttleId,delayMinutes,timestamp}));
}
const api=createApi({supabase,positions:activeShuttlePositions,disruptions});
setInterval(()=>{for(const [key,s] of Object.entries(activeShuttlePositions))if(!fresh(s))delete activeShuttlePositions[key]},15000).unref();
let recentCrowdingReports = [];
let recentIncidents = [];
let cachedStops = [];

// Haversine formula to compute distance in km and ETA in minutes
function calculateETA(shuttleLat, shuttleLng, stopLat, stopLng, vehicle) {
    const index = require("./routes").coords.findIndex(([lat,lng]) => Math.hypot(lat-stopLat,lng-stopLng)<0.0003);
    const etaMinutes = fresh(vehicle) ? vehicle.prediction?.arrivals?.[index] ?? null : null;
    let speed = vehicle.speed;
    if (!speed || speed <= 0) {
        speed = 18;
    }

    const R = 6371;
    const dLat = (stopLat - shuttleLat) * Math.PI / 180;
    const dLng = (stopLng - shuttleLng) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(shuttleLat * Math.PI / 180) * Math.cos(stopLat * Math.PI / 180) * 
        Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceKm = R * c;

    const timeHours = distanceKm / speed;
    const timeMinutes = timeHours * 60;
    
    return {
        distanceKm: parseFloat(distanceKm.toFixed(2)),
        etaMinutes
    };
}

async function fetchStops() {
    if (supabaseUrl.includes('YOUR_SUPABASE_URL')) {
        console.log('[Init] Using verified campus stops (local config).');
        cachedStops = [
            { id: 1, name: 'Main Gate 1 (Katpadi)', lat: 12.968634, lng: 79.156367 },
            { id: 2, name: 'Main Building (MB)', lat: 12.969800, lng: 79.157800 },
            { id: 3, name: 'Tech Tower (TT)', lat: 12.970500, lng: 79.159200 },
            { id: 4, name: 'SJT (Silver Jubilee Tower)', lat: 12.971847, lng: 79.163585 },
            { id: 5, name: "Men's Hostels Q/P/N", lat: 12.973810, lng: 79.164065 },
            { id: 6, name: 'Ladies Hostels G-Block', lat: 12.968256, lng: 79.159605 }
        ];
        return;
    }
    try {
        const { data: stops, error } = await supabase.from('stops').select('*');
        if (error) {
            console.error('Error fetching stops:', error.message);
            return;
        }
        cachedStops = stops || [];
        console.log(`Loaded ${cachedStops.length} stops from Supabase.`);
    } catch (err) {
        console.error('Failed to fetch stops:', err);
    }
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = (req.url || '').split('?')[0];

    // CORS & Security Headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-key');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if(parsedUrl.startsWith('/api/wayline/'))return api.handle(req,res,parsedUrl.split('/').pop());
    if(parsedUrl==='/sw.js'){
      res.setHeader('Content-Type','application/javascript');
      return res.end(fs.readFileSync(path.join(__dirname,'public','sw.js')));
    }
    // Serve Web Frontend
    if (req.method === 'GET' && (parsedUrl === '/' || parsedUrl === '' || parsedUrl === '/index.html' || parsedUrl === '/map' || parsedUrl === '/map.html' || parsedUrl === '/portal' || parsedUrl === '/portal.html')) {
        let fileName = 'index.html';
        if (parsedUrl === '/map' || parsedUrl === '/map.html') fileName = 'map.html';
        else if (parsedUrl === '/portal' || parsedUrl === '/portal.html') fileName = 'portal.html';
        const pagePath = path.join(__dirname, 'public', fileName);
        try {
            const html = fs.readFileSync(pagePath, 'utf-8');
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(html);
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error loading web interface');
        }
        return;
    }

    // Serve bundled UI assets under /shuttle-ui/* and /wayline-ui/*
    const assetPrefix = ['/shuttle-ui/', '/wayline-ui/'].find((p) => parsedUrl.startsWith(p));
    if (req.method === 'GET' && assetPrefix) {
        const dirName = assetPrefix.slice(1, -1);
        const publicUiDir = path.resolve(__dirname, 'public', dirName);
        const relPath = parsedUrl.slice(assetPrefix.length);
        const targetPath = path.resolve(publicUiDir, relPath);
        if (!targetPath.startsWith(publicUiDir + path.sep)) {
            res.writeHead(403, { 'Content-Type': 'text/plain' });
            res.end('Forbidden');
            return;
        }
        const mimeTypes = {
            '.css': 'text/css; charset=utf-8',
            '.js': 'application/javascript; charset=utf-8',
            '.woff2': 'font/woff2',
            '.png': 'image/png',
            '.txt': 'text/plain; charset=utf-8'
        };
        try {
            const data = fs.readFileSync(targetPath);
            const ext = path.extname(targetPath).toLowerCase();
            res.writeHead(200, {
                'Content-Type': mimeTypes[ext] || 'application/octet-stream',
                'Cache-Control': 'public, max-age=86400'
            });
            res.end(data);
        } catch (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Asset not found');
        }
        return;
    }

    // Health & System Diagnostic Endpoint
    if (req.method === 'GET' && parsedUrl === '/api/health') {
        res.setHeader('Content-Type', 'application/json');
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'HEALTHY',
            uptimeSeconds: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
            geofence: CAMPUS_GEOFENCE,
            activeShuttlesCount: Object.keys(activeShuttlePositions).length,
            connectedClientsCount: wss ? wss.clients.size : 0,
            security: {
                adminAuthEnforced: true,
                driverAuthEnforced: true,
                inputValidationActive: true
            }
        }));
        return;
    }

    if (parsedUrl==='/api/analytics/peak-hours') {
        res.setHeader('Content-Type','application/json');
        return res.end(JSON.stringify({success:true,data:{},available:false}));
    }
    if (parsedUrl.startsWith('/api/driver/') || parsedUrl.startsWith('/api/admin/')) {
        res.setHeader('Cache-Control','no-store');
        let authorized=checkAdminAuth(req);
        if(!authorized){
            const bearer=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
            const actor=await api.user(bearer).catch(()=>null);
            const role=actor?.app_metadata?.role;
            authorized=role==='admin'||(role==='driver'&&parsedUrl.startsWith('/api/driver/'));
        }
        if(!authorized){
            res.writeHead(403,{'Content-Type':'application/json'});
            return res.end(JSON.stringify({success:false,error:'Staff access required'}));
        }
    }
    // Driver Incidents (Read-Only)
    if (req.method === 'GET' && parsedUrl === '/api/driver/incidents') {
        res.setHeader('Content-Type', 'application/json');
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, data: recentIncidents }));
        return;
    }

    // Driver Shift Stats
    if (req.method === 'GET' && parsedUrl === '/api/driver/shift-stats') {
        res.setHeader('Content-Type', 'application/json');
        res.writeHead(200);
        res.end(JSON.stringify({
            success: true,
            data: {
                activeDrivers: drivers.size,
                activeVehicles: Object.keys(activeShuttlePositions),
                totalTripsToday: null,
                onTimePerformance: null,
                openIncidentsCount: recentIncidents.length
            }
        }));
        return;
    }

    // PROTECTED ADMIN ENDPOINT: /api/admin/overview
    if (req.method === 'GET' && parsedUrl === '/api/admin/overview') {
        res.setHeader('Content-Type', 'application/json');
        res.writeHead(200);
        res.end(JSON.stringify({
            success: true,
            data: {
                totalVehicles: buses.length,
                activeVehicles: Object.values(activeShuttlePositions).filter(v=>fresh(v)).length,
                maintenanceVehicles: null,
                totalRoutes: 3,
                totalStops: cachedStops?.length || null,
                activeDrivers: drivers.size,
                passengersServedToday: null,
                onTimeReliability: null,
                openDisruptions: disruptions().length,
                systemHealth: {
                    wsServer: "ONLINE",
                    supabaseSync: supabaseUrl.includes('YOUR_SUPABASE_URL') ? 'LOCAL_READY' : 'CLOUD_ACTIVE',
                    gpsStream: Object.values(activeShuttlePositions).some(v=>fresh(v))?'ACTIVE':'NO SIGNAL',
                    authProtection: "ENFORCED"
                }
            }
        }));
        return;
    }

    // PROTECTED ADMIN ENDPOINT: /api/admin/audit-logs
    if (req.method === 'GET' && parsedUrl === '/api/admin/audit-logs') {
        res.setHeader('Content-Type', 'application/json');
        res.writeHead(200);
        res.end(JSON.stringify({
            success: true,
            data: audit
        }));
        return;
    }

    // 404 Catch-All
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(404);
    res.end(JSON.stringify({ success: false, error: 'Endpoint Not Found' }));
});

const wss = new WebSocket.Server({ server });

// 5-Minute Batch Logger
setInterval(async () => {
    try {
        if (supabaseUrl.includes('YOUR_SUPABASE_URL')) {
            return;
        }
        
        const shuttleLogs = Object.values(activeShuttlePositions).map(shuttle => ({
            shuttle_id: shuttle.shuttleId,
            lat: shuttle.lat,
            lng: shuttle.lng,
            speed: shuttle.speed,
            timestamp: new Date().toISOString()
        }));
        
        if (shuttleLogs.length > 0) {
            if(writer) await writer.from('shuttle_logs').insert(shuttleLogs);
        }

        if (recentCrowdingReports.length > 0) {
            const reportsToInsert = [...recentCrowdingReports];
            recentCrowdingReports = [];
            if(writer) await writer.from('crowding_reports').insert(reportsToInsert);
        }
    } catch (err) {
        console.error('[Batch Log] Error writing to Supabase:', err.message);
    }
}, 5 * 60 * 1000);

wss.on('connection', (ws, req) => {
    let url;
    try {
        url = new URL(req.url, `http://${req.headers.host}`);
    } catch (_) {
        url = new URL('http://localhost/?role=passenger');
    }


    const clientShuttleId = url.searchParams.get('shuttleId');
    ws.role='passenger';
    ws.shuttleId = clientShuttleId;
    ws.msgCount = 0;
    ws.windowStart = Date.now();

    console.log(`[WS Connect] Client connected: role=${ws.role}${clientShuttleId ? ` (shuttle: ${clientShuttleId})` : ''}`);

    // Send currently active shuttles to newly connected client immediately
    const activeList = Object.values(activeShuttlePositions).map(s => {
        const stopETAs = cachedStops.map(stop => {
            const etaData = calculateETA(s.lat, s.lng, stop.lat, stop.lng, s);
            return {
                stopId: stop.id,
                stopName: stop.name,
                distanceKm: etaData.distanceKm,
                etaMinutes: etaData.etaMinutes
            };
        });
        return {
            ...s,
            stopETAs
        };
    });

    if (activeList.length > 0) {
        ws.send(JSON.stringify({
            type: 'ALL_SHUTTLES',
            shuttles: activeList
        }));
    }

    ws.on('message', async (message) => {
        try {
            // Rate Limiting: max 40 messages per 10 seconds per connection
            const now = Date.now();
            if (now - ws.windowStart > 10000) {
                ws.msgCount = 0;
                ws.windowStart = now;
            }
            ws.msgCount++;
            if (ws.msgCount > 40) {
                ws.send(JSON.stringify({
                    type: 'ERROR',
                    code: 'RATE_LIMIT_EXCEEDED',
                    message: 'Rate limit exceeded: Please throttle WebSocket telemetry requests.'
                }));
                return;
            }

            const data = JSON.parse(message);
            if (!data || typeof data !== 'object') return;

            if(data.type==='AUTH_DRIVER'){
                if(!buses.includes(clientShuttleId)||ws.pending)return ws.close(1008);
                ws.pending=true;
                const actor=await api.user(data.accessToken);
                if(actor?.app_metadata?.role!=='driver')return ws.close(1008);
                if(ws.readyState!==1||drivers.has(clientShuttleId)||[...drivers.values()].some(d=>d.owner===actor.id))return ws.close(1008);
                const assigned=actor.app_metadata.shuttle_id;
                if(assigned && assigned!==clientShuttleId)return ws.close(1008);
                ws.owner=actor.id;
                drivers.set(clientShuttleId,ws);
                logShift('START',clientShuttleId);
                ws.role='driver';
                ws.send(JSON.stringify({type:'DRIVER_READY'}));
                const limit=setTimeout(()=>ws.close(1008),3600000);
                const verify=setInterval(async()=>{
                    const current=await api.user(data.accessToken).catch(()=>null);
                    if(current?.id!==ws.owner||current?.app_metadata?.role!=='driver'||(current.app_metadata.shuttle_id&&current.app_metadata.shuttle_id!==clientShuttleId))ws.close(1008);
                },60000);
                ws.once('close',()=>clearInterval(verify));
                ws.once('close',()=>clearTimeout(limit));
                return;
            }
            // 1. LOCATION UPDATE (Restricted to verified drivers and admins)
            if (data.type === 'LOCATION_UPDATE' || data.type === 'SHUTTLE_MOVED') {
                if (ws.role !== 'driver' && ws.role !== 'admin') {
                    ws.send(JSON.stringify({
                        type: 'SECURITY_ALERT',
                        code: 'FORBIDDEN',
                        message: 'Permission denied: Driver authorization required to update vehicle telemetry.'
                    }));
                    return;
                }

                // Coordinate validation (Geofence check)
                if (!isValidCoord(data.lat, data.lng)) {
                    ws.send(JSON.stringify({
                        type: 'VALIDATION_ERROR',
                        code: 'INVALID_COORDINATES',
                        message: `Coordinates [${data.lat}, ${data.lng}] are out of VIT Vellore campus geofence bounds.`
                    }));
                    return;
                }

                // Speed validation
                const rawSpeed = data.speed;
                const speed=rawSpeed;
                const previous=activeShuttlePositions[ws.shuttleId];
                if(!validFix(data,previous)){
                    ws.send(JSON.stringify({type:'VALIDATION_ERROR',code:'UNRELIABLE_FIX'}));return;
                }

                const shuttleId = sanitizeString(data.shuttleId || 'vit_general_bus_101', 50);
                if(shuttleId!==ws.shuttleId)return;
                const shuttleType = (shuttleId.includes('faculty') ? 'faculty' : 'general');
                const fare = (shuttleType === 'faculty' ? 0 : 20);
                const name = sanitizeString(data.name || (shuttleType === 'faculty' ? 'Faculty Exclusive Shuttle' : 'General Campus Bus'), 60);

                // Update active shuttle position
                activeShuttlePositions[shuttleId] = {
                    shuttleId: shuttleId,
                    name: name,
                    shuttleType: shuttleType,
                    fare: fare,
                    lat: data.lat,
                    lng: data.lng,
                    capturedAt:data.capturedAt,
                    speed: speed,
                    heading: typeof data.heading === 'number' ? (data.heading % 360) : 0,
                    occupied:Number.isInteger(data.occupied)&&data.occupied>=0&&data.occupied<=(shuttleType==='faculty'?20:40)?data.occupied:null,
                    capacity: (shuttleType === 'faculty' ? 20 : 40),
                    lastUpdated: new Date().toISOString()
                };

                activeShuttlePositions[shuttleId].prediction=prediction(activeShuttlePositions[shuttleId],previous);
                void api.reminders.fix(activeShuttlePositions[shuttleId]);
                // Calculate ETAs for all stops
                const stopETAs = cachedStops.map(stop => {
                    const etaData = calculateETA(data.lat, data.lng, stop.lat, stop.lng, activeShuttlePositions[shuttleId]);
                    return {
                        stopId: stop.id,
                        stopName: stop.name,
                        distanceKm: etaData.distanceKm,
                        etaMinutes: etaData.etaMinutes
                    };
                });

                const broadcastPayload = {
                    type: 'SHUTTLE_MOVED',
                    shuttleId: shuttleId,
                    name: name,
                    shuttleType: shuttleType,
                    fare: fare,
                    lat: data.lat,
                    lng: data.lng,
                    capturedAt:data.capturedAt,
                    speed: speed,
                    heading: activeShuttlePositions[shuttleId].heading,
                    stopETAs: stopETAs
                };

                // Broadcast to all listening passenger/student/faculty/web clients
                wss.clients.forEach((client) => {
                    if (client.readyState === WebSocket.OPEN && client.role !== 'driver') {
                        client.send(JSON.stringify(broadcastPayload));
                    }
                });
            }

            // 2. CROWDING REPORT (Open with input validation)
            else if (data.type === 'REPORT_CROWDING') {
                const allowedLevels = ['Low', 'Moderate', 'High', 'Full', 'low', 'medium', 'high'];
                const sanitizedLevel = sanitizeString(data.level, 20);
                if (!allowedLevels.includes(sanitizedLevel)) {
                    ws.send(JSON.stringify({
                        type: 'VALIDATION_ERROR',
                        code: 'INVALID_CROWD_LEVEL',
                        message: 'Crowd level must be one of Low, Moderate, High, or Full.'
                    }));
                    return;
                }

                recentCrowdingReports.push({
                    shuttle_id: sanitizeString(data.shuttleId || 'unknown', 50),
                    level: sanitizedLevel,
                    timestamp: new Date().toISOString()
                });

                wss.clients.forEach((client) => {
                    if (client.readyState === WebSocket.OPEN && client.role !== 'driver') {
                        client.send(JSON.stringify({
                            type: 'REPORT_CROWDING',
                            shuttleId: sanitizeString(data.shuttleId, 50),
                            level: sanitizedLevel,
                            timestamp: new Date().toISOString()
                        }));
                    }
                });
            }

            // 3. DRIVER INCIDENT (Driver or Admin role required)
            else if (data.type === 'DRIVER_INCIDENT') {
                if (ws.role !== 'driver' && ws.role !== 'admin') {
                    ws.send(JSON.stringify({
                        type: 'SECURITY_ALERT',
                        code: 'FORBIDDEN',
                        message: 'Incident reports can only be published by authenticated drivers or transit ops admins.'
                    }));
                    return;
                }

                if(data.shuttleId!==ws.shuttleId)return;
                const incident = {
                    id: 'inc-' + Date.now(),
                    shuttleId: sanitizeString(data.shuttleId || 'vit_general_bus_101', 50),
                    driverName: sanitizeString(data.driverName || 'Authorized Driver', 60),
                    category: sanitizeString(data.category || 'delay', 30),
                    title: sanitizeString(data.title || 'Operational Transit Disruption', 100),
                    description: sanitizeString(data.description || '', 300),
                    delayMinutes: Math.max(1, Math.min(60, Number(data.delayMinutes) || 5)),
                    timestamp: new Date().toISOString()
                };

                recentIncidents.unshift(incident);logShift('INCIDENT',ws.shuttleId);
                if (recentIncidents.length > 20) recentIncidents.pop();

                console.log(`[Incident Alert] Verified report: ${incident.title}`);

                wss.clients.forEach((client) => {
                    if (client.readyState === WebSocket.OPEN) {
                        client.send(JSON.stringify({
                            type: 'CAMPUS_INCIDENT_ALERT',
                            incident: incident
                        }));
                    }
                });
            }

            // 4. DRIVER TRIP STATE (Driver or Admin role required)
            else if (data.type === 'DRIVER_TRIP_STATE') {
                if (ws.role !== 'driver' && ws.role !== 'admin') {
                    ws.send(JSON.stringify({
                        type: 'SECURITY_ALERT',
                        code: 'FORBIDDEN',
                        message: 'Trip state updates require driver authorization.'
                    }));
                    return;
                }

                wss.clients.forEach((client) => {
                    if (client.readyState === WebSocket.OPEN && client !== ws) {
                        client.send(JSON.stringify({
                            type: 'SHUTTLE_TRIP_UPDATE',
                            shuttleId: sanitizeString(data.shuttleId, 50),
                            tripState: sanitizeString(data.tripState, 30),
                            stopName: sanitizeString(data.stopName, 80),
                            timestamp: new Date().toISOString()
                        }));
                    }
                });
            }
        } catch (e) {
            console.error('[WS Error] Message processing failed:', e.message);
            try {
                ws.send(JSON.stringify({
                    type: 'ERROR',
                    code: 'MALFORMED_PAYLOAD',
                    message: 'Payload could not be parsed or processed safely.'
                }));
            } catch (_) {}
        }
    });

    ws.on('close', () => {
        if(drivers.get(clientShuttleId)===ws){
            drivers.delete(clientShuttleId);logShift('END',clientShuttleId);
            delete activeShuttlePositions[clientShuttleId];
        }
        console.log(`[WS Disconnect] Client closed connection (role: ${ws.role})`);
    });
});

server.listen(Number(process.env.PORT)||8080, async () => {
    console.log('Transit server listening on port',server.address().port);
    await fetchStops();
});
