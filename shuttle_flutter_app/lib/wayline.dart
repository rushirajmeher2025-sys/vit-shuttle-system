part of 'main.dart';

String? studentPhoto(User u) {
  final url = Uri.tryParse(
      '${u.userMetadata?['avatar_url'] ?? u.userMetadata?['picture'] ?? ''}');
  return url != null &&
          url.scheme == 'https' &&
          url.host.endsWith('.googleusercontent.com')
      ? url.toString()
      : null;
}

const places = [
  'Men’s Hostels',
  'Main Gate',
  'Library',
  'SJT',
  'Tech Tower',
  'Food Court',
  'Main Building',
  'Ladies’ Hostels',
  'PRP'
];
const coords = [
  Offset(125, 448),
  Offset(290, 470),
  Offset(290, 307),
  Offset(478, 172),
  Offset(478, 307),
  Offset(125, 307),
  Offset(478, 470),
  Offset(125, 172),
  Offset(290, 172)
];
const services = [
  [0, 5, 2, 8, 3, 4, 6, 1],
  [7, 8, 3, 4, 2, 5, 0, 1, 6]
];

class Trip {
  final int from, to;
  final bool walking;
  Trip(this.from, this.to, this.walking);
  int get bus => from == 7 || to == 7 ? 102 : 101;
  List<int> get stops {
    final line = services[bus - 101],
        a = line.indexOf(from),
        b = line.indexOf(to);
    return a < b
        ? line.sublist(a, b + 1)
        : line.sublist(b, a + 1).reversed.toList();
  }

  int get ride => stops.length + 1;
  int get foot => 6 + 2 * (stops.length - 1);
  int get minutes => walking ? foot : ride + 6;
  String clock(int m) {
    final now = DateTime.now();
    final t = now.hour * 60 + now.minute + m;
    return '${(t ~/ 60) % 24}:${(t % 60).toString().padLeft(2, '0')}';
  }
}

class Planner extends StatefulWidget {
  final ValueChanged<UserRole> onRole;
  const Planner({super.key, required this.onRole});
  @override
  State<Planner> createState() => _PlannerState();
}

class _PlannerState extends State<Planner> {
  StreamSubscription<AuthState>? _auth;
  Timer? _timer;
  String _owner = '';
  bool _eligible = false;
  final _pending = <String, dynamic>{};
  bool _busy = false;
  List<String> simulations = [];
  String keyFor(String k) => _owner.isEmpty ? k : 'wayline.$_owner.$k';
  void _write(String k, dynamic v) {
    final key = keyFor(k);
    if (v is bool) store?.setBool(key, v);
    if (v is int) store?.setInt(key, v);
    if (v is List) store?.setStringList(key, List<String>.from(v));
  }

  void saveField(String k, dynamic v) {
    _write(k, v);
    if (!_eligible) return;
    _pending[k] = v is List ? List<String>.from(v) : v;
    _cache();
    syncStudent();
  }

  void _cache() => store?.setString(keyFor('pending'), jsonEncode(_pending));
  void startSync() {
    if (store == null) return;
    _switch(supabase.auth.currentUser);
    _auth = supabase.auth.onAuthStateChange.listen((e) {
      if (mounted) _switch(e.session?.user);
    }, onError: (Object _) {});
    _timer = Timer.periodic(const Duration(seconds: 45), (_) {
      if (WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed)
        syncStudent();
    });
  }

  void _switch(User? user) {
    final id = user?.id ?? '';
    if (id == _owner) return;
    _owner = id;
    _eligible = user != null &&
        isStudentGoogle(
            user.email,
            user.emailConfirmedAt,
            user.appMetadata['role'],
            user.identities?.map((i) => i.provider).toList() ?? []);
    _pending.clear();
    if (_eligible)
      _pending.addAll(jsonDecode(store!.getString(keyFor('pending')) ?? '{}')
          as Map<String, dynamic>);

    setState(() {
      readLocal();
      from = 0;
      to = 3;
      phase = 0;
      walk = false;
      alert = false;
      live = null;
    });
    if (_eligible) Future.microtask(syncStudent);
  }

  Future<void> syncStudent() async {
    if (!_eligible || _busy || !mounted) return;
    final id = _owner;
    final sent = Map<String, dynamic>.of(_pending);
    _busy = true;
    try {
      final data = await supabase.rpc('wayline_student_sync', params: {
        'expected_id': id,
        'changes': sent
      }).timeout(const Duration(seconds: 12));
      if (!mounted || id != _owner || data is! Map) return;
      sent.forEach((k, v) {
        if (_pending[k] == v) _pending.remove(k);
      });
      _cache();
      data.forEach((k, v) {
        if (!_pending.containsKey(k)) _write(k, v);
      });
      setState(readLocal);
    } catch (_) {
      if (mounted && id == _owner && sent.isNotEmpty)
        message('Saved locally · Sync will retry');
    } finally {
      _busy = false;
      if (mounted &&
          (id != _owner || _pending.keys.any((k) => sent[k] != _pending[k])))
        Future.microtask(syncStudent);
    }
  }

  int from = 0, to = 3, phase = 0;
  bool walk = false, alert = false;
  int lang = 0, notified = 0;
  bool gps = false,
      reminders = false,
      fetching = false,
      payments = false,
      folded = false;
  List<String> saved = [], history = [], classes = [];
  String? live;
  int pushRevision = 0;
  Timer? ticker;
  void refresh(VoidCallback fn) {
    if (mounted) setState(fn);
  }

  @override
  void initState() {
    super.initState();
    startSync();
    loadPrefs();
  }

  final zoom = TransformationController();
  final mapKey = GlobalKey();
  final scroll = ScrollController();
  Trip get trip => Trip(from, to, walk);
  @override
  void dispose() {
    _timer?.cancel();
    _auth?.cancel();
    ticker?.cancel();
    zoom.dispose();
    scroll.dispose();
    super.dispose();
  }

  void change(int next) {
    HapticFeedback.selectionClick();
    if (phase == 0 && next > 0) record();
    setState(() {
      phase = next;
      if (next == 0) alert = false;
    });
    syncReminder();
    if (scroll.hasClients) scroll.jumpTo(0);
  }

  Future<void> choose(bool origin) async {
    String query = '';
    final i = await showModalBottomSheet<int>(
        context: context,
        isScrollControlled: true,
        useSafeArea: true,
        builder: (ctx) => Padding(
            padding: EdgeInsets.fromLTRB(
                20, 20, 20, MediaQuery.viewInsetsOf(ctx).bottom),
            child: SafeArea(
                child: StatefulBuilder(
                    builder: (ctx, update) =>
                        Column(mainAxisSize: MainAxisSize.min, children: [
                          TextField(
                              decoration: InputDecoration(
                                  prefixIcon: const Icon(Icons.search),
                                  hintText:
                                      tr(origin ? 'Leaving from' : 'Going to')),
                              onChanged: (v) =>
                                  update(() => query = v.trim().toLowerCase())),
                          Flexible(
                              child: ListView(shrinkWrap: true, children: [
                            for (int j = 0; j < places.length; j++)
                              if (j != (origin ? to : from) &&
                                  places[j].toLowerCase().contains(query))
                                ListTile(
                                    leading:
                                        const Icon(Icons.location_on_outlined),
                                    title: Text(places[j]),
                                    onTap: () => Navigator.pop(ctx, j)),
                            if (!places.asMap().entries.any((e) =>
                                e.key != (origin ? to : from) &&
                                e.value.toLowerCase().contains(query)))
                              Text(tr('No matching stops'))
                          ]))
                        ])))));
    if (i == null || !mounted) return;
    zoom.value = Matrix4.identity();
    setState(() {
      live = null;
      notified = 0;
      if (origin) {
        from = i;
      } else {
        to = i;
      }
    });
  }

  void sheet(bool pass) {
    showModalBottomSheet<void>(
        context: context,
        useSafeArea: true,
        builder: (ctx) => SafeArea(
            child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(pass ? tr('Pass') : tr('Profile'), style: heading),
                      const SizedBox(height: 18),
                      if (pass) ...[
                        Icon(Icons.confirmation_number_outlined,
                            size: 54, color: kBlue),
                        Center(
                            child: Text('Bus ${trip.bus} · INR 20',
                                style: heading)),
                        Center(child: Text('${places[from]} → ${places[to]}')),
                        if (!payments)
                          Padding(
                              padding: const EdgeInsets.symmetric(vertical: 20),
                              child: Text(
                                  tr('Preview only. Not valid for boarding.'),
                                  textAlign: TextAlign.center)),
                        if (store != null &&
                            verifiedRole(supabase.auth.currentUser) != null)
                          TextButton(
                              onPressed: () {
                                simulations = [
                                  '${DateTime.now().millisecondsSinceEpoch}:${trip.bus}',
                                  ...simulations
                                ].take(20).toList();
                                saveField('simulations', simulations);
                                Navigator.pop(ctx);
                                message(
                                    'Simulation complete · No charge or boarding pass');
                              },
                              child: const Text('Simulate ₹20 payment')),
                        FilledButton(
                            onPressed: () => Navigator.pop(ctx),
                            child: Text(tr('Done')))
                      ] else ...[
                        if (store != null &&
                            verifiedRole(supabase.auth.currentUser) != null)
                          ListTile(
                              leading: studentPhoto(supabase.auth.currentUser!) == null
                                  ? null
                                  : ClipOval(
                                      child: Image.network(studentPhoto(supabase.auth.currentUser!)!,
                                          width: 36,
                                          height: 36,
                                          fit: BoxFit.cover,
                                          errorBuilder: (_, a, b) => const Icon(
                                              Icons.person_outline))),
                              title: Text(
                                  (supabase.auth.currentUser!
                                              .userMetadata?['full_name'] ??
                                          supabase.auth.currentUser!
                                              .userMetadata?['name'] ??
                                          'VIT account')
                                      .toString(),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis),
                              subtitle: Text(supabase.auth.currentUser!.email!,
                                  maxLines: 2, overflow: TextOverflow.ellipsis),
                              trailing: TextButton(
                                  onPressed: () async {
                                    Navigator.pop(ctx);
                                    try {
                                      await supabase.auth
                                          .signOut(scope: SignOutScope.local);
                                      if (mounted) message(tr('Sign out'));
                                    } catch (_) {
                                      if (mounted) {
                                        message(
                                            'Check your connection and try again.');
                                      }
                                    }
                                  },
                                  child: Text(tr('Sign out')))),
                        preferences(ctx),
                        for (final role in UserRole.values)
                          ListTile(
                              leading: Icon(
                                  [
                                    Icons.school_outlined,
                                    Icons.badge_outlined,
                                    Icons.directions_bus_outlined
                                  ][role.index],
                                  color: kBlue),
                              title: Text(tr([
                                'Student',
                                'Faculty',
                                'Driver'
                              ][role.index])),
                              subtitle: Text(role == UserRole.driver
                                  ? 'Manage your shift'
                                  : 'Fleet map and directions'),
                              trailing: const Icon(Icons.chevron_right),
                              onTap: () {
                                Navigator.pop(ctx);
                                plannedBus = trip.bus;
                                widget.onRole(role);
                              })
                      ]
                    ]))));
  }

  TextStyle get heading => TextStyle(
      color: kText,
      fontWeight: FontWeight.w800,
      fontSize: 24,
      letterSpacing: -.9);
  Widget mode(bool walking) {
    final selected = walk == walking;
    return Expanded(
        child: Material(
            color: selected ? kBlue.withValues(alpha: .08) : kSurface,
            shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(13),
                side: BorderSide(
                    color: selected ? kBlue : kBorder,
                    width: selected ? 2 : 1)),
            child: InkWell(
                borderRadius: BorderRadius.circular(13),
                onTap: () => setState(() => walk = walking),
                child: Padding(
                    padding:
                        const EdgeInsets.symmetric(vertical: 10, horizontal: 9),
                    child: Row(children: [
                      Icon(
                          walking
                              ? Icons.directions_walk
                              : Icons.directions_bus_outlined,
                          color: selected ? kBlue : kText,
                          size: 20),
                      const SizedBox(width: 7),
                      Expanded(
                          child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                            Text(
                                walking
                                    ? tr('Walk')
                                    : '${tr('Bus')} ${trip.bus}',
                                style: const TextStyle(
                                    fontWeight: FontWeight.w800)),
                            Text(
                                trip.clock(walking ? trip.foot : trip.ride + 6),
                                style:
                                    TextStyle(fontSize: 12, color: kTextMuted))
                          ]))
                    ])))));
  }

  Widget stop(bool origin) => InkWell(
      onTap: () => choose(origin),
      child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 13, horizontal: 14),
          child: Row(children: [
            Icon(origin ? Icons.radio_button_unchecked : Icons.place_outlined,
                size: 19, color: origin ? kText : kBlue),
            const SizedBox(width: 12),
            Expanded(
                child: Text(places[origin ? from : to],
                    style: const TextStyle(fontWeight: FontWeight.w700))),
            Text(tr(origin ? 'From' : 'To'),
                style: TextStyle(color: kTextMuted, fontSize: 12))
          ])));
  Widget step(IconData icon, int m) =>
      Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 16),
        Text('$m min',
            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12))
      ]);
  Widget board() =>
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        if (phase == 0) ...[
          Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text(tr('Plan your trip'), style: heading),
                Text(
                    trip.foot < trip.ride + 6
                        ? '${tr('Walk')} · ${tr("Faster")}'
                        : trip.foot == trip.ride + 6
                            ? tr('Same ETA')
                            : '${tr('Bus')} · ${tr("Faster")}',
                    style: TextStyle(color: kTextMuted, fontSize: 12))
              ]),
          const SizedBox(height: 16),
          DecoratedBox(
              decoration: BoxDecoration(
                  color: kSurface2, borderRadius: BorderRadius.circular(15)),
              child: Column(children: [
                stop(true),
                Divider(height: 1, indent: 40, endIndent: 16, color: kBorder),
                stop(false)
              ])),
          const SizedBox(height: 14),
          Row(children: [mode(false), const SizedBox(width: 10), mode(true)]),
          const SizedBox(height: 15),
          Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text('${trip.minutes} min',
                    style: heading.copyWith(fontSize: 31)),
                Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                  Text(walk ? tr('Free') : 'INR 20',
                      style: const TextStyle(fontWeight: FontWeight.w800)),
                  if (!walk)
                    Text(live ?? 'Demo · 8:49 AM',
                        style: TextStyle(fontSize: 12, color: kTextMuted))
                ])
              ]),
          const SizedBox(height: 18),
          FilledButton.icon(
              onPressed: () => change(walk ? 2 : 1),
              icon: const Icon(Icons.arrow_forward),
              label: Text(tr(walk ? 'Start walking' : 'View journey')))
        ] else ...[
          Row(children: [
            BackButton(onPressed: () => change(0)),
            Expanded(
                child: Text(!walk && live != null
                    ? (phase == 1 ? live! : 'GPS · ${trip.bus}')
                    : tr('Simulated journey')))
          ]),
          Text(
              phase == 3
                  ? 'Arrived at ${places[to]}'
                  : '${walk ? "Walk" : "Bus ${trip.bus}"} to ${places[to]}',
              style: heading),
          const SizedBox(height: 12),
          if (phase != 3) ...[
            Text(walk
                ? 'Follow the dotted route.'
                : phase == 1
                    ? live == null
                        ? 'Walk 2 min to the stop. Demo departure 8:49 AM.'
                        : 'Walk to the stop · $live'
                    : 'Get off at ${places[to]}, then walk 2 min.'),
            if (phase == 1) ...[
              const SizedBox(height: 12),
              Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  spacing: 4,
                  children: [
                    step(Icons.directions_walk, 2),
                    step(Icons.schedule, 2),
                    step(Icons.directions_bus_outlined, trip.ride),
                    step(Icons.directions_walk, 2)
                  ]),
            ],
            for (final i in trip.stops)
              ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: Icon(Icons.place_outlined, color: kBlue),
                  title: Text(places[i])),
            TextButton.icon(
                onPressed: () {
                  setState(() => alert = !alert);
                  if (phase == 2) syncReminder();
                },
                icon: Icon(alert ? Icons.check : Icons.notifications_none),
                label: Text(tr(alert ? 'Reminder on' : 'Remind me at arrival')))
          ],
          Text(
              '${tr("Arrival")} ${trip.clock(trip.minutes)} · ${trip.minutes} min'),
          const SizedBox(height: 14),
          FilledButton(
              onPressed: () {
                if (phase == 2 && alert) {
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                      behavior: SnackBarBehavior.floating,
                      margin: const EdgeInsets.only(
                          bottom: 120, left: 16, right: 16),
                      content: Text('Your stop · ${places[to]}')));
                }
                change((phase + 1) % 4);
              },
              child: Text(tr([
                '',
                live != null && !walk ? 'I boarded' : 'Simulate boarding',
                live != null && !walk ? 'I arrived' : 'Simulate arrival',
                'Plan another trip'
              ][phase])))
        ]
      ]);
  Widget diagram() => Stack(fit: StackFit.expand, children: [
        InteractiveViewer(
            key: mapKey,
            transformationController: zoom,
            maxScale: 4,
            child: TweenAnimationBuilder<double>(
                key: ValueKey('$from-$to-$phase-$walk'),
                tween: Tween(
                    begin: phase == 3 ? 1.0 : 0.0,
                    end: phase == 3
                        ? 1.0
                        : phase == 2
                            ? 0.76
                            : 0.14),
                duration: Duration(
                    milliseconds: MediaQuery.disableAnimationsOf(context)
                        ? 0
                        : phase == 2
                            ? 3600
                            : 480),
                builder: (_, v, __) =>
                    CustomPaint(painter: CampusPainter(trip, v, night.value)))),
        const Positioned(
            left: 10,
            top: 10,
            child: Chip(
                label: Text('VIT Vellore · Demo map',
                    style: TextStyle(fontSize: 11)),
                visualDensity: VisualDensity.compact)),
        Positioned(
            right: 10,
            top: 10,
            child: Material(
                elevation: 2,
                borderRadius: BorderRadius.circular(14),
                child: Column(children: [
                  for (final i in [1, -1, 0])
                    IconButton(
                        tooltip: i == 0
                            ? 'Reset map'
                            : i == 1
                                ? 'Zoom in'
                                : 'Zoom out',
                        onPressed: () {
                          final z = i == 0
                              ? 1.0
                              : (zoom.value.getMaxScaleOnAxis() + i * .5)
                                  .clamp(1.0, 4.0);
                          final size = mapKey.currentContext!.size!;
                          zoom.value = Matrix4.identity()
                            ..translateByDouble((1 - z) * size.width / 2,
                                (1 - z) * size.height / 2, 0, 1)
                            ..scaleByDouble(z, z, 1, 1);
                        },
                        icon: Icon(
                            i == 0
                                ? Icons.my_location
                                : i == 1
                                    ? Icons.add
                                    : Icons.remove,
                            size: 18),
                        visualDensity: VisualDensity.compact)
                ])))
      ]);
  @override
  Widget build(BuildContext context) => PopScope(
      canPop: phase == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) change(0);
      },
      child: Scaffold(
          appBar: AppBar(
              backgroundColor: kSurface,
              titleSpacing: 14,
              title: Row(children: [
                Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                        color: kBlue, borderRadius: BorderRadius.circular(10)),
                    child: Icon(Icons.directions_bus_rounded,
                        size: 20, color: night.value ? kBg : Colors.white)),
                const SizedBox(width: 9),
                Flexible(
                    child:
                        Text('Wayline', style: heading.copyWith(fontSize: 21)))
              ]),
              actions: [
                IconButton(
                    tooltip: 'Pass',
                    icon: const Icon(Icons.confirmation_number_outlined),
                    onPressed: () => sheet(true)),
                IconButton(
                    tooltip: 'Change theme',
                    icon: Icon(night.value
                        ? Icons.light_mode_outlined
                        : Icons.dark_mode_outlined),
                    onPressed: () {
                      night.value = !night.value;
                      store?.setBool('darkMode', night.value);
                      setState(() {});
                    }),
                IconButton(
                    tooltip: 'Campus services',
                    icon: const Icon(Icons.account_circle_outlined),
                    onPressed: () => sheet(false))
              ]),
          body: SafeArea(child: LayoutBuilder(builder: (context, box) {
            final wide = box.maxWidth >= 820;
            final panel = Material(
                key: const Key("tripPanel"),
                color: kSurface,
                borderRadius: BorderRadius.circular(24),
                elevation: 3,
                shadowColor: Colors.black26,
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  if (!wide)
                    GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: () => setState(() => folded = !folded),
                        onVerticalDragEnd: (v) => setState(
                            () => folded = (v.primaryVelocity ?? 0) > 0),
                        child: Center(
                            child: Container(
                                width: 42,
                                height: 4,
                                margin: const EdgeInsets.symmetric(vertical: 9),
                                decoration: BoxDecoration(
                                    color: kBorder,
                                    borderRadius: BorderRadius.circular(3))))),
                  if (folded && !wide)
                    ListTile(
                        title: Text(places[to]),
                        trailing: Text('${trip.minutes} min'),
                        onTap: () => setState(() => folded = false))
                  else
                    Flexible(
                        child: SingleChildScrollView(
                            controller: scroll,
                            padding: const EdgeInsets.all(20),
                            child: board()))
                ]));
            if (wide) {
              return Row(children: [
                SizedBox(
                    width: 404,
                    child: Padding(
                        padding: const EdgeInsets.all(14), child: panel)),
                Expanded(child: diagram())
              ]);
            }
            return Column(children: [
              Expanded(child: diagram()),
              ConstrainedBox(
                  constraints: BoxConstraints(maxHeight: box.maxHeight * .65),
                  child: panel)
            ]);
          }))));
}

class CampusPainter extends CustomPainter {
  final Trip trip;
  final double progress;
  final bool dark;
  CampusPainter(this.trip, this.progress, this.dark);
  @override
  void paint(Canvas canvas, Size size) {
    final scale = math.min(size.width / 610, size.height / 460);
    canvas.translate(
        size.width / 2 - 315 * scale, size.height / 2 - 312 * scale);
    canvas.scale(scale);
    final p = Paint()..color = tone(0xffeeeae1, 0xff253342);
    canvas.drawPaint(p);
    final r = math.Random(5);
    for (int x = -24; x < 34; x++) {
      for (int y = -10; y < 20; y++) {
        final o = Offset(x * 55.0, y * 52.0);
        if ((o.dx - 315).abs() > size.width / (2 * scale) + 60 ||
            (o.dy - 312).abs() > size.height / (2 * scale) + 60) {
          continue;
        }
        if (r.nextDouble() < .24) {
          p.color = tone(0xffc2d8b4, 0xff35534a);
          for (int i = 0; i < 5; i++) {
            canvas.drawCircle(
                o + Offset(r.nextDouble() * 36, r.nextDouble() * 34), 7, p);
          }
        } else {
          p.color = tone(0xffdbd6cc, 0xff304254);
          canvas.drawRRect(
              RRect.fromRectAndRadius(o & Size(22 + r.nextDouble() * 24, 32),
                  const Radius.circular(5)),
              p);
        }
      }
    }
    p
      ..color = tone(0xffffffff, 0xff455465)
      ..strokeWidth = 20;
    for (double x in [125, 290, 478]) {
      canvas.drawLine(Offset(x, -1500), Offset(x, 1600), p);
    }
    for (double y in [172, 307, 470]) {
      canvas.drawLine(Offset(-2000, y), Offset(2800, y), p);
    }
    final path = Path()
      ..addPolygon(trip.stops.map((i) => coords[i]).toList(), false);
    final metric = path.computeMetrics().first;
    p
      ..style = PaintingStyle.stroke
      ..color = kBlue
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = 9
      ..strokeCap = StrokeCap.round;
    if (trip.walking) {
      for (double i = 0; i < metric.length; i += 19) {
        canvas.drawPath(metric.extractPath(i, i + 2), p);
      }
    } else {
      canvas.drawPath(path, p);
    }
    void label(String text, Offset center, Color color) {
      final tp = TextPainter(
          text: TextSpan(
              text: text,
              style: TextStyle(
                  fontFamily: 'Manrope',
                  fontWeight: FontWeight.w800,
                  fontSize: 19,
                  color: color,
                  shadows: [Shadow(color: kSurface, blurRadius: 4)])),
          textDirection: TextDirection.ltr)
        ..layout();
      tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
      tp.dispose();
    }

    p.style = PaintingStyle.fill;
    for (int i = 0; i < places.length; i++) {
      final o = coords[i];
      canvas.drawCircle(o, trip.stops.contains(i) ? 12 : 9,
          p..color = trip.stops.contains(i) ? kBlue : kTextMuted);
      canvas.drawCircle(o, 6, p..color = kSurface);
      label(places[i], o + Offset(0, o.dy > 400 ? 32 : -30), kText);
    }
    final heading = metric.getTangentForOffset(metric.length * progress);
    final at = metric.getTangentForOffset(metric.length * progress)?.position ??
        coords[trip.from];
    canvas.drawRRect(
        RRect.fromRectAndRadius(
            Rect.fromCenter(center: at, width: 76, height: 40),
            const Radius.circular(13)),
        p..color = kText);
    if (heading != null && !trip.walking) {
      canvas.save();
      canvas.translate(at.dx, at.dy);
      canvas.rotate(heading.angle * -1);
      canvas.drawPath(
          Path()
            ..moveTo(42, 0)
            ..lineTo(32, -7)
            ..lineTo(32, 7)
            ..close(),
          p..color = kBlue);
      canvas.restore();
    }
    label(trip.walking ? 'Walk' : '${trip.bus}', at, kSurface);
  }

  @override
  bool shouldRepaint(CampusPainter old) =>
      old.progress != progress || old.trip != trip || old.dark != dark;
}
