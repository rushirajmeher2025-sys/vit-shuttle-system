part of 'main.dart';

class WaylineOpening extends StatefulWidget {
  final Widget child;
  final Future<void>? firstFrame;
  const WaylineOpening({super.key, required this.child, this.firstFrame});
  @override
  State<WaylineOpening> createState() => _OpeningState();
}

class _OpeningState extends State<WaylineOpening> {
  bool visible = false, checked = false;
  final _done = Completer<void>();
  Future<void> get dismissed => _done.future;
  void _dismiss() {
    if (!_done.isCompleted) _done.complete();
    visible = false;
  }

  @override
  void dispose() {
    _dismiss();
    super.dispose();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final reduced = MediaQuery.disableAnimationsOf(context);
    if (!checked) {
      checked = true;
      final prefs = store;
      if (prefs != null && prefs.getBool('wayline.intro.seen') != true) {
        prefs.setBool('wayline.intro.seen', true);
        visible = !reduced;
      }
    }
    if (reduced || !visible) _dismiss();
  }

  @override
  Widget build(BuildContext context) => Stack(fit: StackFit.expand, children: [
        ExcludeFocus(
            excluding: visible,
            child: ExcludeSemantics(excluding: visible, child: widget.child)),
        if (visible)
          CampusOpening(
              firstFrame: widget.firstFrame, onDone: () => setState(_dismiss))
      ]);
}

void replayOpening(BuildContext context) {
  showGeneralDialog<void>(
      context: context,
      transitionDuration: Duration.zero,
      pageBuilder: (ctx, _, __) => CampusOpening(onDone: () {
            if (ModalRoute.of(ctx)?.isCurrent == true) Navigator.pop(ctx);
          }));
}

class CampusOpening extends StatefulWidget {
  final VoidCallback onDone;
  final Future<void>? firstFrame;
  const CampusOpening({super.key, required this.onDone, this.firstFrame});
  @override
  State<CampusOpening> createState() => _RideState();
}

class _RideState extends State<CampusOpening>
    with SingleTickerProviderStateMixin {
  late final AnimationController ride = AnimationController(
      vsync: this, duration: const Duration(milliseconds: 2500));
  bool finished = false, ready = false;
  void finish() {
    if (finished || !mounted) return;
    finished = true;
    ride.stop();
    widget.onDone();
  }

  @override
  void initState() {
    super.initState();
    // The Android launch screen can cover the first few seconds of a cold start.
    final frame = widget.firstFrame;
    ready = frame == null;
    frame?.then((_) {
      if (!mounted || finished) return;
      ready = true;
      if (!MediaQuery.disableAnimationsOf(context)) ride.forward();
    });
    ride.addStatusListener((s) {
      if (s == AnimationStatus.completed) finish();
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      ride.stop();
    } else if (ready && !ride.isAnimating && !finished) {
      ride.forward();
    }
  }

  @override
  void dispose() {
    ride.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return AnimatedBuilder(
        animation: ride,
        builder: (_, child) => Opacity(
            opacity: still ? 1 : ((1 - ride.value) * 10).clamp(0.0, 1.0),
            child: child),
        child: Material(
            color: kSurface,
            child: SafeArea(
                child: Stack(children: [
              Center(
                  child: SingleChildScrollView(
                      padding: const EdgeInsets.symmetric(
                          vertical: 60, horizontal: 10),
                      child: ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 540),
                          child:
                              Column(mainAxisSize: MainAxisSize.min, children: [
                            AspectRatio(
                                aspectRatio: 2,
                                child: CustomPaint(
                                    painter: _CampusRide(ride, still))),
                            Text('Wayline',
                                style: TextStyle(
                                    fontSize: 40,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: -2,
                                    color: kText)),
                            Text('VIT VELLORE',
                                style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: 2.4,
                                    color: kTextMuted)),
                          ])))),
              Positioned(
                  right: 16,
                  top: 12,
                  child: OutlinedButton(
                      style: OutlinedButton.styleFrom(
                          minimumSize: const Size(100, 48),
                          foregroundColor: kText,
                          backgroundColor: kBg),
                      onPressed: finish,
                      child: Text(still ? 'Done' : 'Skip intro')))
            ]))));
  }
}

class _CampusRide extends CustomPainter {
  final Animation<double> ride;
  final bool still;
  _CampusRide(this.ride, this.still) : super(repaint: ride);
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 360);
    final p = Paint();
    void box(double x, double y, double w, double h, double r, Color col) {
      canvas.drawRRect(
          RRect.fromRectAndRadius(
              Rect.fromLTWH(x, y, w, h), Radius.circular(r)),
          p..color = col);
    }

    void dot(double x, double y, double r, Color col) =>
        canvas.drawCircle(Offset(x, y), r, p..color = col);
    final q = still ? 1.0 : (ride.value / .82).clamp(0.0, 1.0);
    final x = 44 + 272 * q * q * (3 - 2 * q);
    dot(245, 78 - 36 * q, 24, kBlue);
    for (final (l, w, h) in const <(double, double, double)>[
      (33, 66, 44),
      (92, 58, 64),
      (145, 70, 83),
      (210, 64, 57),
      (266, 60, 41)
    ]) {
      box(l, 122 - h, w, h, 3, kBorder);
      for (double i = l + 9; i < l + w - 6; i += 13) {
        for (double j = 132 - h; j < 112; j += 15) {
          box(i, j, 6, 9, 1, kSurface);
        }
      }
    }
    box(158, 27, 44, 95, 3, kText);
    box(154, 25, 52, 5, 2, kBlue);
    dot(180, 49, 13, kSurface);
    box(179, 40, 2, 10, 1, kText);
    box(179, 48, 8, 2, 1, kText);
    for (double i = 166; i < 198; i += 12) {
      box(i, 73, 5, 49, 2, kSurface);
    }
    for (final i in const <double>[25, 77, 124, 236, 290, 334]) {
      box(i - 1, 95, 2, 27, 1, kText);
      final green = tone(0xffaacba3, 0xff35534a);
      dot(i, 90, 12, green);
      dot(i + 4, 98, 9, green);
    }
    box(14, 121, 332, 2, 1, kBorder);
    box(44, 144, 272, 4, 2, kBorder);
    box(44, 144, x - 44 + .1, 4, 2, kBlue);
    for (final i in const <double>[44, 180, 316]) {
      dot(i, 146, 7, i <= x ? kBlue : kBorder);
      dot(i, 146, 3, kSurface);
    }
    final y = 94 - math.sin(q * math.pi * 8) * math.sin(q * math.pi);
    const navy = Color(0xff19293a);
    box(x - 34, y, 68, 32, 7, kBlue);
    box(x - 30, y + 5, 60, 14, 3, navy);
    for (double i = -16; i <= 16; i += 16) {
      box(x + i, y + 5, 2, 14, 0, kBlue);
    }
    box(x - 34, y + 21, 56, 3, 1, Colors.white);
    box(x + 27, y + 22, 7, 4, 2, const Color(0xffffe29e));
    for (final i in const <double>[-20, 20]) {
      dot(x + i, 126, 7, navy);
      dot(x + i, 126, 3, Colors.white);
    }
  }

  @override
  bool shouldRepaint(_CampusRide old) => true;
}
