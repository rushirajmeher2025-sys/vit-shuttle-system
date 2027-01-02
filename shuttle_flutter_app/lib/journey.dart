part of 'main.dart';

// Distance estimates use provisional campus coordinates, not published schedules.
class Trip {
  final int from, to;
  final bool walking;
  final int? pickup;
  final int delay;
  Trip(this.from, this.to, this.walking, {this.pickup, this.delay = 0});
  int get bus => from == 7 || to == 7 ? 102 : 101;
  List<int> get stops {
    final line = services[bus - 101],
        a = line.indexOf(from),
        b = line.indexOf(to);
    return a < b
        ? line.sublist(a, b + 1)
        : line.sublist(b, a + 1).reversed.toList();
  }

  int get ride {
    final route = stops;
    double distance = 0;
    for (var i = 1; i < route.length; i++) {
      final a = geoPoints[route[i - 1]];
      distance += metres(a.first, a.last, route[i]);
    }
    return math.max(
        1, (distance * 1.15 / 300 + (route.length - 2) * .4).ceil());
  }

  int get foot => math.max(
      1,
      (metres(geoPoints[from].first, geoPoints[from].last, to) * 1.3 / 75)
          .ceil());
  int get busMinutes => ride + (pickup ?? 4) + 2 + delay;
  int get minutes => walking ? foot : busMinutes;
  String clock(int m) {
    final t = DateTime.now().add(Duration(minutes: m));
    return '${t.hour}:${t.minute.toString().padLeft(2, "0")}';
  }
}

class ShuttleFix {
  final DateTime at;
  final int? seats, wait;
  final Offset? point;
  final double? bearing;
  const ShuttleFix(this.at, this.seats, this.wait, this.point, this.bearing);
  bool get fresh => DateTime.now().difference(at).inSeconds < 60;
  static ShuttleFix? read(Map v, Trip route, DateTime now) {
    final at = DateTime.tryParse('${v['lastUpdated']}');
    if (at == null ||
        now.difference(at).inSeconds >= 60 ||
        at.difference(now).inSeconds > 5) {
      return null;
    }
    final pred = v['prediction'];
    int? wait;
    Offset? point;
    double? bearing;
    if (pred is Map) {
      final line = services[route.bus - 101], a = pred['from'], b = pred['to'];
      final direction = pred['direction'];
      final fraction = pred['fraction'];
      if (line.contains(a) &&
          line.contains(b) &&
          fraction is num &&
          fraction >= 0 &&
          fraction <= 1) {
        point = Offset.lerp(coords[a], coords[b], fraction.toDouble());
        if (direction == 1 || direction == -1) {
          bearing = (coords[b] - coords[a]).direction +
              (direction == 1 ? 0 : math.pi);
        }
      }
      final eta = pred['arrivals']?['${route.from}'];
      if (eta is int &&
          eta >= 0 &&
          direction == (line.indexOf(route.to) - line.indexOf(route.from)).sign) {
        wait = eta;
      }
    }
    final seats = v['occupied'] is int && v['capacity'] is int
        ? (v['capacity'] as int) - (v['occupied'] as int)
        : null;
    return ShuttleFix(at, seats, wait, point, bearing);
  }
}

extension _Decision on _PlannerState {
  ShuttleFix? get signal => fix?.fresh == true ? fix : null;
  bool get unavailable =>
      signal != null &&
      (signal!.wait == null || signal!.seats == 0 || signal!.wait! < 2);
  String get guidance {
    final v = signal;
    if (v == null) {
      return lostSignal
          ? 'Signal lost · Estimate'
          : serviceOffline
              ? 'Offline · Estimate'
              : 'Estimated · No live GPS';
    }
    if (v.seats == 0) return 'Full · Walk instead';
    if (v.wait == null) return 'GPS · Pickup unknown';
    if (v.wait! < 2) return 'Arriving · May miss';
    return 'Pickup ~${v.wait} min${v.seats == null ? '' : ' · ${v.seats} seats'}';
  }

  String get decision {
    if (unavailable) return 'Walk · ${trip.foot} min';
    final diff = trip.busMinutes - trip.foot;
    if (diff == 0) return tr('Same ETA');
    return '${tr(diff > 0 ? "Walk" : "Bus")} · ${diff.abs()} min faster';
  }

  String? get classHint {
    final now = DateTime.now();
    int? soon;
    for (final row in classes) {
      final x = row.split(':').map(int.parse).toList();
      final m = x[1] - now.hour * 60 - now.minute;
      if (x[0] == now.weekday &&
          x[2] == to &&
          m >= 0 &&
          m <= 60 &&
          (soon == null || m < soon)) {
        soon = m;
      }
    }
    if (soon == null) return null;
    final left = soon -
        (unavailable ? trip.foot : math.min(trip.foot, trip.busMinutes)) -
        3;
    return 'Class · ${left <= 0 ? "Leave now" : "Leave in $left min"}';
  }

  Future<void> demo(BuildContext ctx) async {
    if (issuing) return;
    issuing = true;
    final id = _owner, bus = trip.bus;
    try {
      final result = await supabase.rpc('wayline_demo_pass',
          params: {'vehicle': bus}).timeout(const Duration(seconds: 12));
      if (!mounted || !ctx.mounted || id != _owner) return;
      simulations = [
        '${DateTime.now().millisecondsSinceEpoch}:$bus',
        ...simulations
      ].take(20).toList();
      saveField('simulations', simulations);
      final expiry = DateTime.parse(result['expires']).toLocal();
      Navigator.pop(ctx);
      await showDialog<void>(
          context: context,
          builder: (dialog) => AlertDialog(
                  title: Text('Demo · Bus $bus'),
                  content: SingleChildScrollView(
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                    QrImageView(
                        data: result['code'],
                        size: 210,
                        backgroundColor: Colors.white),
                    Text(
                        '₹20 simulated · No charge\nExpires ${expiry.hour}:${expiry.minute.toString().padLeft(2, "0")} · Not valid for boarding',
                        textAlign: TextAlign.center)
                  ])),
                  actions: [
                    TextButton(
                        onPressed: () => Navigator.pop(dialog),
                        child: Text(tr('Done')))
                  ]));
    } catch (_) {
      if (ctx.mounted) {
        Navigator.pop(ctx);
        message('Demo unavailable · Check connection and student sign-in');
      }
    } finally {
      issuing = false;
    }
  }
}
