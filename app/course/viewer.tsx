import React, { useRef, useState, useEffect } from 'react';
import { View, ActivityIndicator, Text, Pressable } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCourseStore } from '../../src/store/courseStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';


import { ThemeWrapper } from '../../src/components/ui/ThemeWrapper';

export default function CourseViewerScreen() {
  const { id } = useLocalSearchParams();
  const { courses } = useCourseStore();
  const router = useRouter();
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState<string | null>(null);

  const course = courses.find((c) => c.id === id);

  useEffect(() => {
    async function loadHtml() {
      try {
        // Fallback HTML with basic bridge implementation to prevent hanging
        const fallbackHtml = `
          <!DOCTYPE html><html>
          <body style="background:#F8F7FF;padding:40px;font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:80vh;">
            <h1 id="title" style="color:#2D2D3A;text-align:center;">${course?.title}</h1>
            <p style="color:#8E8EA0;text-align:center;max-width:300px;">Getting your materials ready...</p>
            <script>
              window.addEventListener('message', (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'COURSE_DATA') {
                  document.getElementById('title').innerText = data.payload.title;
                  window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CONTENT_READY' }));
                }
              });
              // Auto-ready as a safety net
              setTimeout(() => {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CONTENT_READY' }));
              }, 1500);
            </script>
          </body></html>
        `;
        setHtmlContent(fallbackHtml);
        
        // Try to load the real asset if possible
        const asset = Asset.fromModule(require('../../assets/webview/course-template.html'));
        try {
          await asset.downloadAsync();
          if (asset.localUri) {
            const content = await FileSystem.readAsStringAsync(asset.localUri);
            setHtmlContent(content);
          } else {
            // If download succeeds but uri is missing, at least stop loading
            setTimeout(() => setIsLoading(false), 2000);
          }
        } catch (downloadError) {
          console.warn('Asset download failed, using fallback:', downloadError);
          // If asset fails, the fallback is already set and will send CONTENT_READY
        }
      } catch (e) {
        console.error('Failed to load webview asset', e);
        setIsLoading(false);
      }
    }

    loadHtml();
  }, [course]);

  const onMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'PROGRESS_UPDATE') {
        console.log(`Progress for course ${id}: ${data.value * 100}%`);
        // Update progress in store if needed
      }
      if (data.type === 'CONTENT_READY') {
        setIsLoading(false);
      }
      if (data.type === 'FINISH_COURSE') {
        useCourseStore.getState().completeCourse(id as string);
        router.back();
      }

    } catch (e) {
      console.error('Webview message error', e);
    }
  };

  const injectData = () => {
    if (course && webViewRef.current) {
      const data = JSON.stringify({
        type: 'COURSE_DATA',
        payload: {
          title: course.title,
          description: course.description,
          instructor: course.instructor
        }
      });
      
      // Standard postMessage (works well on iOS)
      webViewRef.current.postMessage(data);
      
      // Fallback injection for Android if postMessage is flaky during load
      webViewRef.current.injectJavaScript(`
        try {
          if (typeof initApp === 'function') {
            initApp(${JSON.stringify({ title: course.title, description: course.description, instructor: course.instructor })});
          } else {
            window.postMessage('${data.replace(/'/g, "\\'")}', '*');
          }
        } catch(e) {}
        true;
      `);
    }
  };

  if (!course) return null;

  return (
    <ThemeWrapper>
      <SafeAreaView className="flex-1 bg-background dark:bg-[#12121A]" edges={['top']}>
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-border dark:border-[#2D2D3F] bg-surface dark:bg-[#1E1E2D]">
          <Pressable onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={setIsLoading ? "#7C6FF7" : "#2D2D3A"} style={{ color: '#7C6FF7' }} />
          </Pressable>
          <Text className="text-textPrimary dark:text-white font-bold flex-1 text-center mx-4" numberOfLines={1}>
            {course.title}
          </Text>
          <View className="w-10" />
        </View>

        <View className="flex-1">
          {htmlContent && (
            <WebView
              ref={webViewRef}
              originWhitelist={['*']}
              source={{ html: htmlContent, baseUrl: '' }}
              onMessage={onMessage}
              onLoadEnd={injectData}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              className="flex-1"
            />
          )}
          
          {isLoading && (
            <View className="absolute inset-0 bg-background dark:bg-[#12121A] items-center justify-center">
              <ActivityIndicator size="large" color="#7C6FF7" />
              <Text className="text-textMuted dark:text-textMuted mt-4 font-medium">Loading Course Content...</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </ThemeWrapper>
  );
}

