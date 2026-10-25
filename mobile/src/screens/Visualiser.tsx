import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from 'react-native-webview';
import { Header } from '../components/Header';
import { openExternal } from '../lib/api';
import { useTheme, type Theme } from '../lib/theme';
import { parseVisualiserMessage, VISUALISER_URL, visualiserNavAction } from '../lib/visualiser';

/**
 * Embeds the kitchen visualiser (kitchen-visualizer/, served from Vercel) in a
 * WebView tab. The visualiser detects window.ReactNativeWebView and posts its
 * "Chat to us" payload here instead of opening wa.me — onSendDesign drops that
 * message into the app chat so the customer never leaves the app.
 */
export function Visualiser({ onSendDesign }: { onSendDesign: (text: string) => void }) {
  const theme = useTheme();
  const s = styles(theme);
  const web = useRef<WebView>(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState<string | null>(null);

  // Hardware back walks the page's own history while this tab is focused;
  // otherwise the press falls through to the navigator's default behaviour.
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack.current) { web.current?.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, []));

  const onMessage = useCallback((e: WebViewMessageEvent) => {
    const design = parseVisualiserMessage(e.nativeEvent.data);
    if (design) onSendDesign(design.text);
  }, [onSendDesign]);

  const onNav = useCallback((nav: WebViewNavigation) => { canGoBack.current = nav.canGoBack; }, []);

  const onShouldStart = useCallback((req: { url: string }) => {
    const action = visualiserNavAction(req.url);
    if (action === 'stay') return true;
    if (action === 'external') {
      // wa.me must hit the OS intent system to reach the WhatsApp app; a Custom
      // Tab would strand it on the "continue to chat" landing page.
      if (/wa\.me|whatsapp\.com/i.test(req.url)) void Linking.openURL(req.url).catch(() => {});
      else void openExternal(req.url).catch(() => {});
    }
    return false;
  }, []);

  const retry = useCallback(() => setFailed(null), []);

  return (
    <View style={[s.root, { backgroundColor: theme.panel }]}>
      <Header title="Kitchen visualiser" sub="HDS Cut & Edge" />
      {failed ? (
        <View style={s.center}>
          <Text style={[s.errTitle, { color: theme.ink }]}>The visualiser couldn't load</Text>
          <Text style={[s.errBody, { color: theme.muted }]}>{failed}</Text>
          <Pressable style={[s.retry, { backgroundColor: theme.red }]} onPress={retry}>
            <Text style={s.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          ref={web}
          source={{ uri: VISUALISER_URL }}
          style={s.web}
          domStorageEnabled
          pullToRefreshEnabled
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures
          startInLoadingState
          renderLoading={() => (
            <View style={[s.loading, { backgroundColor: '#000' }]}>
              <ActivityIndicator color={theme.red} size="large" />
            </View>
          )}
          onMessage={onMessage}
          onNavigationStateChange={onNav}
          onShouldStartLoadWithRequest={onShouldStart}
          onError={e => setFailed(e.nativeEvent.description || 'Check your internet connection.')}
          onHttpError={e => setFailed(`The visualiser returned an error (${e.nativeEvent.statusCode}).`)}
        />
      )}
    </View>
  );
}

const styles = (t: Theme) => StyleSheet.create({
  root: { flex: 1 },
  web: { flex: 1, backgroundColor: '#000' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  errTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  errBody: { fontSize: 14, textAlign: 'center', marginBottom: 16 },
  retry: { borderRadius: 10, paddingHorizontal: 22, paddingVertical: 11 },
  retryText: { color: '#fff', fontWeight: '700' },
});
