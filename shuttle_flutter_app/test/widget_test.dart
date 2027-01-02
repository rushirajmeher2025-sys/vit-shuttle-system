import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shuttle_flutter_app/main.dart';

import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets(
      'Cold start waits for the first Android frame before timing the intro',
      (tester) async {
    SharedPreferences.setMockInitialValues({});
    store = await SharedPreferences.getInstance();
    addTearDown(() {
      store = null;
    });
    final frame = Completer<void>();
    await tester.pumpWidget(MaterialApp(
        home: WaylineOpening(
            firstFrame: frame.future, child: const Text('Planner'))));
    await tester.pump(const Duration(seconds: 6));
    expect(find.text('Skip intro'), findsOneWidget);
    frame.complete();
    await tester.pump();
    await tester.pump();
    await tester.pump(const Duration(seconds: 2));
    expect(find.text('Skip intro'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 550));
    expect(find.text('Skip intro'), findsNothing);
  });

  testWidgets(
      'Opening plays once, auto closes, supports skip and reduced motion',
      (tester) async {
    SharedPreferences.setMockInitialValues({});
    store = await SharedPreferences.getInstance();
    addTearDown(() {
      store = null;
    });
    Widget app(bool reduced) => MaterialApp(
        home: MediaQuery(
            data: MediaQueryData(disableAnimations: reduced),
            child: const WaylineOpening(child: Text('Planner'))));
    await tester.pumpWidget(app(false));
    expect(find.text('Skip intro'), findsOneWidget);
    await tester.pump(const Duration(seconds: 2));
    expect(find.text('Skip intro'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 510));
    expect(find.text('Skip intro'), findsNothing);
    await tester.pumpWidget(const SizedBox());
    await tester.pumpWidget(app(false));
    expect(find.text('Skip intro'), findsNothing);
    await tester.pumpWidget(const SizedBox());
    await store!.clear();
    await tester.pumpWidget(app(true));
    expect(find.text('Skip intro'), findsNothing);
    await tester.pumpWidget(const SizedBox());
    await store!.clear();
    await tester.pumpWidget(app(false));
    await tester.tap(find.text('Skip intro'));
    await tester.pump();
    expect(find.text('Skip intro'), findsNothing);
  });

  test('Google student account restrictions', () {
    expect(
        isStudentGoogle('s@vitstudent.ac.in', 'yes', null, ['google']), isTrue);
    for (final email in [
      'a@gmail.com',
      'a@vit.ac.in',
      'a@vitstudent.ac.in.example'
    ]) {
      expect(isStudentGoogle(email, 'yes', null, ['google']), isFalse);
    }
    expect(
        isStudentGoogle('s@vitstudent.ac.in', 'yes', null, ['email']), isFalse);
    expect(
        isStudentGoogle('s@vitstudent.ac.in', null, null, ['google']), isFalse);
  });

  test('campus email and role checks', () {
    expect(campusRole('s@vitstudent.ac.in', 'yes', null), UserRole.student);
    expect(campusRole('f@VIT.AC.IN', 'yes', null), UserRole.faculty);
    expect(campusRole('s@vitstudent.ac.in.fake', 'yes', null), isNull);
    expect(campusRole('s@vitstudent.ac.in', null, null), isNull);
    expect(campusRole('staff@example.org', 'yes', 'driver'), UserRole.driver);
  });

  test('GPS freshness, direction and pickup estimates', () {
    final now = DateTime.now();
    final vehicle = {
      'lastUpdated': now.toIso8601String(),
      'capacity': 40,
      'occupied': 40,
      'prediction': {
        'from': 0,
        'to': 5,
        'fraction': .5,
        'arrivals': {'0': 3, '3': 6},
        'direction': 1
      }
    };
    final fix = ShuttleFix.read(vehicle, Trip(0, 3, false), now)!;
    expect(fix.wait, 3);
    expect(fix.seats, 0);
    expect(ShuttleFix.read(vehicle, Trip(3, 0, false), now)!.wait, isNull);
    expect(
        ShuttleFix.read(
            vehicle, Trip(0, 3, false), now.add(const Duration(minutes: 1))),
        isNull);
    expect(Trip(0, 3, false, pickup: 3, delay: 2).minutes,
        Trip(0, 3, false).ride + 7);
  });
  test('all stop pairs have a connected path', () {
    for (int i = 0; i < places.length; i++) {
      for (int j = 0; j < places.length; j++) {
        if (i == j) continue;
        final t = Trip(i, j, false);
        expect(t.stops.first, i);
        expect(t.stops.last, j);
        expect(t.minutes, t.busMinutes);
        expect(t.foot, greaterThan(0));
        expect(t.ride, greaterThan(0));
      }
    }
  });
  for (final width in [320, 390, 1100]) {
    testWidgets('planner $width', (t) async {
      await t.binding
          .setSurfaceSize(Size(width.toDouble(), width == 320 ? 640 : 820));
      addTearDown(() => t.binding.setSurfaceSize(null));
      final beforeRender = DateTime.now();
      await t.pumpWidget(const MyApp());
      await t.pumpAndSettle();
      Future<void> tap(String label) async {
        final f = find.text(label);
        await t.ensureVisible(f);
        await t.pumpAndSettle();
        await t.tap(f);
        await t.pumpAndSettle();
      }

      // Rendering may cross a minute boundary.
      String expected(DateTime now) {
        final arrival =
            now.add(Duration(minutes: Trip(0, 3, false).busMinutes));
        return '${arrival.hour}:${arrival.minute.toString().padLeft(2, "0")}';
      }

      final times = {expected(beforeRender), expected(DateTime.now())};
      expect(find.byWidgetPredicate((w) => w is Text && times.contains(w.data)),
          findsOneWidget);
      for (final action in ['Zoom in', 'Zoom out', 'Reset map']) {
        await t.tap(find.byTooltip(action));
        await t.pumpAndSettle();
      }
      await tap('Walk');
      await tap('Start walking');
      await tap('Simulate arrival');
      await tap('Plan another trip');
      await tap('From');
      await t.enterText(find.byType(TextField), 'Ladies');
      await t.pumpAndSettle();
      await tap('Ladies’ Hostels');
      await tap('Bus 102');
      await tap('View journey');
      await tap('Simulate boarding');
      await tap('Remind me at arrival');
      await tap('Simulate arrival');
      await tap('Plan another trip');
      for (final label in ['Change theme', 'Pass', 'Campus services']) {
        await t.tap(label == 'Campus services'
            ? find.text('Profile')
            : find.byTooltip(label));
        await t.pumpAndSettle();
        if (label == 'Change theme') {
          expect(t.widget<Material>(find.byKey(const Key('tripPanel'))).color,
              kSurface);
          expect(
              t.widget<AppBar>(find.byType(AppBar)).backgroundColor, kSurface);
          expect(find.text('Bus 102'), findsOneWidget);
        }
        if (label == 'Pass') await tap('Done');
        if (label == 'Campus services') {
          expect(find.text('Driver'), findsOneWidget);
        }
      }
    });
  }
  for (final role in UserRole.values) {
    testWidgets('auth $role', (t) async {
      await t.pumpWidget(MaterialApp(home: AuthScreen(role: role)));
      await t.pumpAndSettle();
      expect(find.text('Continue with Google'),
          role == UserRole.student ? findsOneWidget : findsNothing);
      if (role != UserRole.driver) {
        await t.tap(find.text('Register'));
      } else {
        expect(find.text('Register'), findsNothing);
      }
      await t.pumpAndSettle();
      expect(find.byType(TextField), findsNWidgets(2));
    });
    testWidgets('offline $role', (t) async {
      await t.binding.setSurfaceSize(const Size(360, 740));
      addTearDown(() => t.binding.setSurfaceSize(null));
      await t.pumpWidget(MaterialApp(
          home: role == UserRole.driver
              ? const DriverModeScreen(online: false)
              : PassengerMapScreen(
                  online: false, userRole: role, userEmail: 'demo@vit.ac.in')));
      await t.pump(const Duration(seconds: 1));
      if (role == UserRole.driver) {
        await t.tap(find.text('Faculty'));
        await t.pumpAndSettle();
        await t.tap(find.text('START'));
        await t.pump();
        expect(find.text('Offline'), findsOneWidget);
      } else {
        final pass = find.textContaining('Pass');
        await t.tap(pass.first);
        await t.pump(const Duration(milliseconds: 400));
        expect(find.text('Close preview'), findsOneWidget);
      }
      await t.pumpWidget(const SizedBox.shrink());
    });
  }
}
