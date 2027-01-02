part of 'main.dart';

class _ReadPass extends StatefulWidget {
  const _ReadPass();
  @override
  State<_ReadPass> createState() => _ReadPassState();
}

class _ReadPassState extends State<_ReadPass> {
  bool read = false;
  @override
  Widget build(BuildContext context) => Scaffold(
      appBar: AppBar(title: const Text('Scan boarding QR')),
      body: MobileScanner(onDetect: (result) {
        if (read || !mounted) return;
        for (final b in result.barcodes) {
          final value = b.rawValue ?? '';
          if (RegExp(r'^DEMO-[a-f0-9-]{36}$').hasMatch(value)) {
            read = true;
            Navigator.pop(context, value);
            return;
          }
        }
      }));
}

extension _Push on _PlannerState {
  Future<void> syncReminder() async {
    if (store == null ||
        apiHost.isEmpty ||
        kIsWeb ||
        supabase.auth.currentUser == null) {
      return;
    }
    const key = String.fromEnvironment('FCM_API_KEY');
    const app = String.fromEnvironment('FCM_APP_ID');
    const sender = String.fromEnvironment('FCM_SENDER_ID');
    const project = String.fromEnvironment('FCM_PROJECT_ID');
    if (key.isEmpty ||
        ![TargetPlatform.android, TargetPlatform.iOS]
            .contains(defaultTargetPlatform)) {
      return;
    }
    final revision = ++pushRevision;
    try {
      if (walk || !(phase == 1 && reminders || phase == 2 && alert)) {
        await callService('alert', {'cancel': true});
        return;
      }
      if (Firebase.apps.isEmpty) {
        await Firebase.initializeApp(
            options: const FirebaseOptions(
                apiKey: key,
                appId: app,
                messagingSenderId: sender,
                projectId: project));
      }
      final messaging = FirebaseMessaging.instance;
      final auth = await messaging.requestPermission();
      if (auth.authorizationStatus == AuthorizationStatus.denied) {
        throw Exception();
      }
      final token = await messaging.getToken();
      if (!mounted || revision != pushRevision) return;
      if (token == null) throw Exception();
      await callService('alert', {
        'target': token,
        'bus': trip.bus,
        'stop': phase == 2 ? to : from,
        'arrival': phase == 2,
        'lang': lang
      });
      if (mounted) message(tr('Background reminder active'));
    } catch (_) {
      if (mounted) message(tr('Keep Wayline open for reminders'));
    }
  }
}
