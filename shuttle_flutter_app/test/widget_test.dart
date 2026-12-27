import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shuttle_flutter_app/main.dart';

void main() {
  test('all stop pairs have a connected path', () {
    for (int i = 0; i < places.length; i++) {
      for (int j = 0; j < places.length; j++) {
        if (i == j) continue;
        final t = Trip(i, j, false);
        expect(t.stops.first, i);
        expect(t.stops.last, j);
        expect(t.minutes, t.ride + 6);
      }
    }
  });
  for (final width in [320, 390, 1100]) {
    testWidgets('planner $width', (t) async {
      await t.binding
          .setSurfaceSize(Size(width.toDouble(), width == 320 ? 640 : 820));
      addTearDown(() => t.binding.setSurfaceSize(null));
      await t.pumpWidget(const MyApp());
      await t.pumpAndSettle();
      Future<void> tap(String label) async {
        final f = find.text(label);
        await t.ensureVisible(f);
        await t.pumpAndSettle();
        await t.tap(f);
        await t.pumpAndSettle();
      }

      final arrival = DateTime.now().add(const Duration(minutes: 12));
      expect(
          find.text(
              '${arrival.hour}:${arrival.minute.toString().padLeft(2, "0")}'),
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
        await t.tap(find.byTooltip(label));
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
