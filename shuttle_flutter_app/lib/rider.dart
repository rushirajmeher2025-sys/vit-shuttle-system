part of 'main.dart';

const apiHost = String.fromEnvironment('WAYLINE_URL');
SharedPreferences? store;
const geoPoints = [
  [12.97381, 79.164065],
  [12.968634, 79.156367],
  [12.968807, 79.15694],
  [12.971847, 79.163585],
  [12.9705, 79.1592],
  [12.969718, 79.158588],
  [12.9698, 79.1578],
  [12.968256, 79.159605],
  [12.972287, 79.16609]
];
double metres(double lat, double lng, int i) =>
    Geolocator.distanceBetween(lat, lng, geoPoints[i][0], geoPoints[i][1]);
Future<Map<String, dynamic>> callService(String action,
    [Map<String, dynamic>? body]) async {
  if (apiHost.isEmpty) throw Exception('Online service unavailable');
  final url = Uri.parse('$apiHost/api/wayline/$action');
  if (url.scheme != 'https' && !['127.0.0.1', 'localhost'].contains(url.host)) {
    throw Exception('Secure connection required');
  }
  final auth = body == null ? null : supabase.auth.currentSession?.accessToken;
  final r = await (body == null
          ? http.get(url)
          : http.post(url,
              headers: {
                'Content-Type': 'application/json',
                if (auth != null) 'Authorization': 'Bearer $auth'
              },
              body: jsonEncode(body)))
      .timeout(const Duration(seconds: 15));
  final data = jsonDecode(r.body) as Map<String, dynamic>;
  if (r.statusCode != 200) {
    throw Exception(data['error'] ?? 'Service unavailable');
  }
  return data;
}

Future<void> validateRide(BuildContext context, int bus) async {
  String code = '';
  final input = TextEditingController();
  final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
              title: Text('Validate bus $bus'),
              content: TextField(
                  controller: input,
                  onChanged: (v) => code = v.trim(),
                  decoration: const InputDecoration(
                      hintText: 'Scan or paste pass code')),
              actions: [
                TextButton(
                    onPressed: () async {
                      final value = await Navigator.of(ctx).push<String>(
                          MaterialPageRoute(builder: (_) => const _ReadPass()));
                      if (value != null && ctx.mounted) {
                        input.text = value;
                        code = value;
                      }
                    },
                    child: const Text('Camera')),
                TextButton(
                    onPressed: () => Navigator.pop(ctx, false),
                    child: const Text('Cancel')),
                FilledButton(
                    onPressed: () => Navigator.pop(ctx, true),
                    child: const Text('Validate and use'))
              ]));
  if (ok != true) return;
  String result;
  try {
    await callService('redeem', {'bus': bus, 'code': code});
    result = 'Boarding accepted';
  } catch (e) {
    result = e.toString();
  }
  if (context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(result)));
  }
}

extension _RiderTools on _PlannerState {
  String tr(String key) => lang == 0 ? key : words[key]?[lang - 1] ?? key;
  void message(String text) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(text)));
  }

  void readLocal() {
    final p = store;
    if (p == null) return;
    lang = p.getInt(keyFor('language')) ?? 0;
    gps = p.getBool(keyFor('pickup')) ?? false;
    reminders = p.getBool(keyFor('alerts')) ?? false;
    saved = p.getStringList(keyFor('saved')) ?? [];
    history = p.getStringList(keyFor('history')) ?? [];
    classes = p.getStringList(keyFor('classes')) ?? [];
    simulations = p.getStringList(keyFor('simulations')) ?? [];
  }

  void loadPrefs() {
    if (store == null) return;
    readLocal();
    if (history.isNotEmpty) {
      final x = history.first.split(':');
      from = int.parse(x[0]);
      to = int.parse(x[1]);
      walk = x.last == 'true';
    }
    final now = DateTime.now();
    int soon = 61;
    for (final c in classes) {
      final x = c.split(':').map(int.parse).toList();
      final m = x[1] - now.hour * 60 - now.minute;
      if (x.first == now.weekday && m >= 0 && m < soon && x.last != from) {
        soon = m;
        to = x.last;
        walk = trip.foot < trip.ride + 6;
      }
    }
    if (soon <= 60) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        message(
            'Class · ${places[to]} · Leave in ${math.max(0, soon - trip.minutes)} min');
      });
    }
    if (gps) locate();
    if (apiHost.isNotEmpty) {
      poll();
      ticker = Timer.periodic(const Duration(seconds: 15), (_) => poll());
    }
  }

  Future<void> locate() async {
    try {
      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }
      if (![LocationPermission.always, LocationPermission.whileInUse]
          .contains(permission)) {
        throw Exception();
      }
      final p = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.medium,
          timeLimit: const Duration(seconds: 10));
      if (!mounted || !gps || phase != 0) return;
      final ds = List.generate(
          places.length, (i) => metres(p.latitude, p.longitude, i));
      final d = ds.reduce(math.min), i = ds.indexOf(d);
      if (d > 1500 || p.accuracy > 500) {
        message('Outside campus or low GPS accuracy');
        return;
      }
      if (i != to) refresh(() => from = i);
      message('Nearest stop · ${places[i]}');
    } catch (_) {
      message('Location unavailable. Select pickup manually.');
    }
  }

  Future<void> poll() async {
    if (fetching ||
        !mounted ||
        WidgetsBinding.instance.lifecycleState == AppLifecycleState.paused) {
      return;
    }
    fetching = true;
    try {
      final data = await callService('fleet');
      if (!mounted) return;
      final id = trip.bus;
      final v = (data['vehicles'] as List)
          .where((e) => e['shuttleId'].toString().endsWith('$id'))
          .firstOrNull;
      String? status;
      if (v != null) {
        final lat = (v['lat'] as num).toDouble(),
            lng = (v['lng'] as num).toDouble();
        final wait = (metres(lat, lng, from) *
                1.25 /
                ((v['speed'] as num) * 1000 / 60).clamp(100, 550))
            .ceil();
        final seats =
            v['occupied'] == null ? null : v['capacity'] - v['occupied'];
        status =
            'GPS ~$wait min${seats == null ? "" : seats == 0 ? " · Full" : " · $seats seats"}';
        if (wait > 4) notified = 0;
        if (phase < 2 && !walk && reminders && wait <= 2 && notified != id) {
          notified = id;
          message('Bus $id · Pickup in about $wait min');
        }
        if (phase == 2 && alert && !walk && metres(lat, lng, to) < 220) {
          alert = false;
          message('Approaching ${places[to]}');
        }
      }
      refresh(() {
        live = status;
        payments = data['payments'] == true;
      });
    } catch (_) {
      if (mounted) {
        refresh(() {
          live = null;
          payments = false;
        });
      }
    } finally {
      fetching = false;
    }
  }

  void record() {
    final key = '$from:$to:$walk';
    history.remove(key);
    history.insert(0, key);
    history = history.take(8).toList();
    saveField('history', history);
  }

  Future<void> trips() async {
    int day = DateTime.now().weekday;
    await showModalBottomSheet<void>(
        context: context,
        useSafeArea: true,
        isScrollControlled: true,
        builder: (ctx) => SafeArea(
            child: StatefulBuilder(
                builder: (ctx, update) => ListView(
                        shrinkWrap: true,
                        padding: const EdgeInsets.all(20),
                        children: [
                          Text(tr('Trips'), style: heading),
                          ListTile(
                              leading: const Icon(Icons.directions_walk),
                              title: Text(
                                  '${tr("Walking directions to")} ${places[to]}'),
                              onTap: () async {
                                final ok = await launchUrl(
                                    Uri.https('www.google.com', '/maps/dir/', {
                                      'api': '1',
                                      'origin': geoPoints[from].join(','),
                                      'destination': geoPoints[to].join(','),
                                      'travelmode': 'walking'
                                    }),
                                    mode: LaunchMode.externalApplication);
                                if (!ok && mounted) message('Maps unavailable');
                              }),
                          ListTile(
                              leading: const Icon(Icons.bookmark_outline),
                              title: Text(saved.contains('$to')
                                  ? '${tr("Unsave")} ${places[to]}'
                                  : tr('Save destination')),
                              onTap: () => update(() {
                                    if (!saved.remove('$to')) saved.add('$to');
                                    saveField('saved', saved);
                                  })),
                          Text(tr('Saved stops')),
                          for (final s in saved)
                            ListTile(
                                title: Text(places[int.parse(s)]),
                                onTap: () =>
                                    useTrip(ctx, from, int.parse(s), false)),
                          if (simulations.isNotEmpty)
                            ExpansionTile(
                                title: const Text('Payment simulations'),
                                children: [
                                  for (final row in simulations)
                                    ListTile(
                                        title: Text(
                                            'Bus ${row.split(":").last} · ₹20 simulated'),
                                        subtitle: Text(
                                            '${DateTime.fromMillisecondsSinceEpoch(int.parse(row.split(":").first)).toString().substring(0, 16)} · No charge'))
                                ]),
                          Text(tr('Recent trips')),
                          for (final h in history)
                            ListTile(
                                title: Text(
                                    '${places[int.parse(h.split(':')[0])]} → ${places[int.parse(h.split(':')[1])]}'),
                                trailing: Icon(h.endsWith('true')
                                    ? Icons.directions_walk
                                    : Icons.directions_bus_outlined),
                                onTap: () => useTrip(
                                    ctx,
                                    int.parse(h.split(':')[0]),
                                    int.parse(h.split(':')[1]),
                                    h.endsWith('true'))),
                          Text(tr('Class timetable')),
                          for (final c in classes)
                            ListTile(
                                title: Text(className(c)),
                                trailing: IconButton(
                                    icon: const Icon(Icons.close),
                                    onPressed: () => update(() {
                                          classes.remove(c);
                                          saveField('classes', classes);
                                        }))),
                          DropdownButton<int>(
                              value: day,
                              items: List.generate(
                                  7,
                                  (i) => DropdownMenuItem(
                                      value: i + 1, child: Text(days[i]))),
                              onChanged: (v) => update(() => day = v!)),
                          FilledButton(
                              onPressed: () async {
                                final time = await showTimePicker(
                                    context: ctx,
                                    initialTime:
                                        const TimeOfDay(hour: 9, minute: 0));
                                if (time != null && ctx.mounted) {
                                  update(() {
                                    final value =
                                        '$day:${time.hour * 60 + time.minute}:$to';
                                    if (!classes.contains(value)) {
                                      if (classes.length >= 200) {
                                        message("Class limit reached");
                                        return;
                                      }
                                      classes.add(value);
                                    }
                                    saveField('classes', classes);
                                  });
                                }
                              },
                              child:
                                  Text('${tr("Add class")} · ${places[to]}')),
                        ]))));
  }

  String className(String c) {
    final x = c.split(':').map(int.parse).toList();
    return '${days[x.first - 1]} · ${x[1] ~/ 60}:${(x[1] % 60).toString().padLeft(2, "0")} · ${places[x.last]}';
  }

  void useTrip(BuildContext ctx, int a, int b, bool walking) {
    if (a == b) {
      message('Select another pickup');
      Navigator.pop(ctx);
      return;
    }
    Navigator.pop(ctx);
    zoom.value = Matrix4.identity();
    refresh(() {
      from = a;
      to = b;
      walk = walking;
      phase = 0;
      alert = false;
      live = null;
    });
    syncReminder();
  }

  Widget preferences(BuildContext ctx) => StatefulBuilder(
      builder: (ctx, update) => Column(children: [
            ListTile(
                leading: const Icon(Icons.history),
                title: Text(tr('Trips')),
                onTap: () {
                  Navigator.pop(ctx);
                  trips();
                }),
            DropdownButton<int>(
                isExpanded: true,
                value: lang,
                items: List.generate(
                    3,
                    (i) => DropdownMenuItem(
                        value: i,
                        child: Text(['English', 'தமிழ்', 'हिन्दी'][i]))),
                onChanged: (v) {
                  saveField('language', v!);
                  refresh(() => lang = v!);
                  Navigator.pop(ctx);
                }),
            SwitchListTile(
                title: Text(tr('Use nearest stop')),
                value: gps,
                onChanged: (v) {
                  update(() => gps = v);
                  saveField('pickup', v);
                  if (v) {
                    Navigator.pop(ctx);
                    locate();
                  }
                }),
            SwitchListTile(
                title: Text(tr('Reminders')),
                subtitle: Text(tr('Keep Wayline open for reminders')),
                value: reminders,
                onChanged: (v) {
                  update(() => reminders = v);
                  saveField('alerts', v);
                  if (phase == 1) syncReminder();
                }),
            ListTile(
                leading: const Icon(Icons.phone_outlined),
                title: Text('${tr("Security")} · VIT hostel'),
                subtitle: const Text('0416 220 2527'),
                onTap: () => launchUrl(Uri.parse('tel:+914162202527'))),
            TextButton(
                onPressed: () {
                  for (final key in ['history', 'classes', 'saved']) {
                    saveField(key, <String>[]);
                  }
                  saved = [];
                  history = [];
                  classes = [];
                  Navigator.pop(ctx);
                  message('Saved trips and classes cleared');
                },
                child: Text(tr('Clear trips and classes')))
          ]));
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

class Checkout extends StatefulWidget {
  final int bus;
  const Checkout(this.bus, {super.key});
  @override
  State<Checkout> createState() => _CheckoutState();
}

class _CheckoutState extends State<Checkout> {
  bool busy = false;
  String status = '';
  Map<String, dynamic>? ticket;
  String get orderKey => 'order-${supabase.auth.currentUser?.id}';
  Future<void> run(String action) async {
    if (busy) return;
    setState(() {
      busy = true;
      status = '';
      ticket = null;
    });
    try {
      if (supabase.auth.currentUser == null) {
        throw Exception('Sign in through Campus services first');
      }
      if (action == 'buy') {
        final result = await callService('checkout', {'bus': widget.bus});
        await store!
            .setString(orderKey, jsonEncode({...result, 'bus': widget.bus}));
      }
      final order = jsonDecode(store!.getString(orderKey)!);
      if (action == 'verify') {
        ticket = null;
        ticket = await callService('ticket', {'code': order['code']});
      } else {
        await launchUrl(Uri.parse(order['url']),
            mode: LaunchMode.externalApplication);
      }
    } catch (e) {
      status = e.toString();
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (apiHost.isEmpty || store == null) return const SizedBox.shrink();
    final value = store!.getString(orderKey);
    final order = value == null ? null : jsonDecode(value);
    return Column(children: [
      if (busy)
        const LinearProgressIndicator()
      else if (order == null)
        TextButton(
            onPressed: () => run('buy'),
            child: const Text('Pay INR 20 via UPI'))
      else ...[
        Text('Order · Bus ${order["bus"]}'),
        TextButton(
            onPressed: () => run('open'), child: const Text('Open payment')),
        TextButton(
            onPressed: () => run('verify'),
            child: const Text('Check payment / show QR')),
        if (ticket != null) ...[
          Image.memory(base64Decode(ticket!['qr'].split(',').last), width: 220),
          SelectableText(order['code']),
          Text(
              'Expires ${DateTime.fromMillisecondsSinceEpoch(ticket!["expires"])}')
        ],
        TextButton(
            onPressed: () async {
              final ok = await showDialog<bool>(
                  context: context,
                  builder: (c) => AlertDialog(
                          title: const Text('Remove payment link?'),
                          content: const Text(
                              'This cannot cancel or refund a payment.'),
                          actions: [
                            TextButton(
                                onPressed: () => Navigator.pop(c, true),
                                child: const Text('Remove'))
                          ]));
              if (ok == true) {
                await store!.remove(orderKey);
                if (mounted) setState(() => ticket = null);
              }
            },
            child: const Text('Remove order from device'))
      ],
      Text(status)
    ]);
  }
}

const words = <String, List<String>>{
  'I boarded': ['ஏறிவிட்டேன்', 'सवार हो गया'],
  'I arrived': ['வந்துவிட்டேன்', 'पहुँच गया'],
  "Faster": ["விரைவு", "तेज़"],
  "Same ETA": ["ஒரே நேரம்", "समान समय"],
  "Done": ["முடிந்தது", "हो गया"],
  "No matching stops": ["நிறுத்தம் இல்லை", "कोई स्टॉप नहीं मिला"],
  "Student": ["மாணவர்", "छात्र"],
  "Faculty": ["ஆசிரியர்", "शिक्षक"],
  "Driver": ["ஓட்டுநர்", "चालक"],
  "Arrival": ["வருகை", "आगमन"],
  "Simulated journey": ["மாதிரிப் பயணம்", "नमूना यात्रा"],
  "Remind me at arrival": ["வந்ததும் நினைவூட்டு", "पहुँचने पर याद दिलाएँ"],
  "Preview only. Not valid for boarding.": [
    "முன்னோட்டம் மட்டும். பயணத்திற்கு செல்லாது.",
    "केवल पूर्वावलोकन। यात्रा के लिए मान्य नहीं।"
  ],
  "Walking directions to": ["நடை வழி", "पैदल मार्ग"],
  "Unsave": ["நீக்கு", "हटाएँ"],
  "Clear trips and classes": [
    "பயணங்கள் மற்றும் வகுப்புகளை நீக்கு",
    "यात्राएँ और कक्षाएँ हटाएँ"
  ],
  "Clear saved preferences and trips": [
    "விருப்பங்களையும் பயணங்களையும் நீக்கு",
    "प्राथमिकताएँ और यात्राएँ हटाएँ"
  ],
  "Keep Wayline open for reminders": [
    "நினைவூட்ட Wayline திறந்திருக்க வேண்டும்",
    "सूचना के लिए Wayline खुला रखें"
  ],
  "Background reminder active": [
    "பின்னணி நினைவூட்டல் இயங்குகிறது",
    "पृष्ठभूमि सूचना चालू"
  ],
  "Camera": ["கேமரா", "कैमरा"],
  "Sign out": ["வெளியேறு", "लॉग आउट"],
  "Driver shift": ["ஓட்டுநர் பணி", "चालक की पाली"],
  "Validate boarding code": [
    "பயணக் குறியீட்டைச் சரிபார்",
    "बोर्डिंग कोड जाँचें"
  ],
  "Validate and use": ["சரிபார்த்துப் பயன்படுத்து", "जाँचकर उपयोग करें"],
  "Check payment / show QR": [
    "பணம் சரிபார் / QR காட்டு",
    "भुगतान जाँचें / QR दिखाएँ"
  ],
  "Open UPI payment": ["UPI கட்டணம்", "UPI भुगतान खोलें"],
  "Pay ₹20 via UPI": ["UPI மூலம் ₹20 செலுத்து", "UPI से ₹20 दें"],
  "Preview only · No boarding authorization": [
    "முன்னோட்டம் மட்டும் · பயணத்திற்கு செல்லாது",
    "केवल पूर्वावलोकन · यात्रा मान्य नहीं"
  ],
  "Remove order from device": ["ஆர்டரை நீக்கு", "ऑर्डर हटाएँ"],
  "On": ["இயக்கம்", "चालू"],
  "Off": ["நிறுத்தம்", "बंद"],
  "Validate pass": ["பயணச் சீட்டைச் சரிபார்", "पास जाँचें"],
  "End shift": ["பணியை முடி", "पाली समाप्त करें"],
  "Start GPS sharing": ["GPS பகிர்வைத் தொடங்கு", "GPS साझा करें"],
  "Confirm arrival": ["வருகையை உறுதிசெய்", "आगमन की पुष्टि करें"],
  'Plan your trip': ['பயணத் திட்டம்', 'यात्रा की योजना'],
  'From': ['இருந்து', 'से'],
  'To': ['வரை', 'तक'],
  'Walk': ['நடை', 'पैदल'],
  'Bus': ['பேருந்து', 'बस'],
  'View journey': ['பயணம் பார்க்க', 'यात्रा देखें'],
  'Start walking': ['நடக்கத் தொடங்கு', 'पैदल चलें'],
  'Home': ['முகப்பு', 'होम'],
  'Trips': ['பயணங்கள்', 'यात्राएँ'],
  'Pass': ['பாஸ்', 'पास'],
  'Profile': ['சுயவிவரம்', 'प्रोफ़ाइल'],
  'Language': ['மொழி', 'भाषा'],
  'Saved stops': ['சேமித்த இடங்கள்', 'सहेजे गए स्टॉप'],
  'Recent trips': ['சமீபப் பயணங்கள்', 'हाल की यात्राएँ'],
  'Class timetable': ['வகுப்பு அட்டவணை', 'समय सारणी'],
  'Use nearest stop': ['அருகிலுள்ள நிறுத்தம்', 'निकटतम स्टॉप'],
  'Reminders': ['நினைவூட்டல்கள்', 'रिमाइंडर'],
  'Fleet map': ['பேருந்து வரைபடம்', 'बस मानचित्र'],
  'Save destination': ['இடத்தை சேமி', 'गंतव्य सहेजें'],
  'Sign in': ['உள்நுழை', 'साइन इन'],
  'Free': ['இலவசம்', 'मुफ़्त'],
  'Simulate boarding': ['ஏறும் மாதிரி', 'बस में चढ़ें'],
  'Simulate arrival': ['வருகை மாதிரி', 'गंतव्य पर पहुँचें'],
  'Plan another trip': ['அடுத்த பயணம்', 'नई यात्रा'],
  'Remind me before arrival': ['வருகை நினைவூட்டல்', 'आगमन का रिमाइंडर'],
  'Reminder on': ['நினைவூட்டல் செயலில்', 'रिमाइंडर चालू'],
  'Leaving from': ['புறப்படும் இடம்', 'प्रस्थान'],
  'Going to': ['சேரும் இடம்', 'गंतव्य'],
  'Security': ['பாதுகாப்பு', 'सुरक्षा'],
  'Add class': ['வகுப்பு சேர்', 'कक्षा जोड़ें'],
  'Settings': ['அமைப்புகள்', 'सेटिंग्स']
};
