import OfficeScrollScene from '../components/OfficeScrollScene'; // Adjust the import path as necessary
import MyMonitorScreen from '../components/HomeScreen'; // Your own component

export default function App() {
  return (
    <main>
      <OfficeScrollScene
        MonitorScreenComponent={MyMonitorScreen}
        monitorScreenProps={{ /* optional props */ }}
        scrollHeightVh={320}
      />
    </main>
  );
}