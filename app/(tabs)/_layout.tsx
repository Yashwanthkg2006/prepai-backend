import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="login" />
      <Tabs.Screen name="register" />
      <Tabs.Screen name="setup" />
      <Tabs.Screen name="question" />
      <Tabs.Screen name="feedback" />
      <Tabs.Screen name="report" />
      <Tabs.Screen name="history" />
    </Tabs>
  );
}