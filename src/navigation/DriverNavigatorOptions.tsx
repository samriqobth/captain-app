import { StyleSheet, Platform } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faHome, faGaugeHigh, faComments, faWalkieTalkie, faClipboardList, faClipboard, faChartLine, faUser, faTriangleExclamation, faFlag } from '@fortawesome/free-solid-svg-icons';
import { useTheme, Text, View, XStack, Image } from 'tamagui';
import { config } from '../utils';
import { configCase } from '../utils/format';
import { format } from 'date-fns';
import { useTempStore } from '../contexts/TempStoreContext';
import { useOrderManager } from '../contexts/OrderManagerContext';
import { useChat } from '../contexts/ChatContext';
import useAppTheme from '../hooks/use-app-theme';
import DriverOnlineToggle from '../components/DriverOnlineToggle';
import DeviceInfo from 'react-native-device-info';

const isAndroid = Platform.OS === 'android';
const importedIconsMap = {
    faHome,
    faGaugeHigh,
    faComments,
    faWalkieTalkie,
    faClipboardList,
    faClipboard,
    faChartLine,
    faUser,
    faTriangleExclamation,
    faFlag,
};

function getDefaultTabIcon(routeName) {
    // Check if able to load from config/env setting first
    const routeIconConfig = config(`${configCase(routeName)}_ICON`);
    if (routeIconConfig && importedIconsMap[routeIconConfig]) {
        return importedIconsMap[routeIconConfig];
    }

    let icon;
    switch (routeName) {
        case 'DriverDashboardTab':
            icon = faGaugeHigh;
            break;
        case 'DriverTaskTab':
            icon = faClipboardList;
            break;
        case 'DriverReportTab':
            icon = faFlag;
            break;
        case 'DriverChatTab':
            icon = faWalkieTalkie;
            break;
        case 'DriverAccountTab':
            icon = faUser;
            break;
    }

    return icon;
}

export function ReportDateHeader({ resource }: { resource: 'fuelReport' | 'issue' }) {
    const { store } = useTempStore();
    const createdAt = store[resource]?.created_at;
    const date = createdAt ? new Date(createdAt) : null;
    return (
        <Text color='$textPrimary' fontSize={18} fontWeight='bold' numberOfLines={1}>
            {date && Number.isFinite(date.getTime()) ? format(date, 'MMM dd, yyyy HH:mm') : ''}
        </Text>
    );
}

export function DriverNavigatorOptions({ Navigator }) {
    const theme = useTheme();
    const { isDarkMode } = useAppTheme();
    const { allActiveOrders } = useOrderManager();
    const { unreadCount } = useChat();
    const screenOptions = ({ route }) => {
        const focusedColor = theme.primary.val;
        const blurredColor = theme.tabIconBlur.val;

        const badge = route.name === 'DriverTaskTab' ? allActiveOrders.length : route.name === 'DriverChatTab' ? unreadCount : undefined;
        return {
            ...(badge === undefined ? {} : { tabBarBadge: badge, tabBarBadgeStyle: { marginRight: -5, opacity: badge ? 1 : 0.5 } }),
            headerTitle: '',
            headerLeft: () => (
                <View pl='$3'>
                    <XStack alignItems='center'>
                        <Image source={require('../../assets/navigator-icon-transparent.png')} style={{ width: 18, height: 18, marginRight: 5 }} />
                        <Text color='$textPrimary' fontSize={20} fontWeight='bold'>
                            Navigator
                        </Text>
                    </XStack>
                    <Text color='$textSecondary' fontSize={8} ml={25}>
                        v{DeviceInfo.getVersion()} #{DeviceInfo.getBuildNumber()}
                    </Text>
                </View>
            ),
            headerRight: (props) => (
                <View pr='$3'>
                    <DriverOnlineToggle {...props} />
                </View>
            ),
            headerStyle: {
                backgroundColor: isDarkMode ? theme.background.val : theme.background.val,
                elevation: 0,
                shadowOpacity: 0,
                borderBottomWidth: 0,
                borderColor: isDarkMode ? 'transparent' : theme['$gray-300'].val,
            },
            headerShadowVisible: false,
            tabBarBackground: () => {
                if (isAndroid) {
                    return (
                        <View
                            style={[
                                StyleSheet.absoluteFill,
                                {
                                    width: '100%',
                                    height: '100%',
                                    backgroundColor: isDarkMode ? theme.background.val : theme['$gray-100'].val,
                                    borderColor: theme.borderColor.val,
                                    borderTopWidth: 1,
                                    borderWidth: 0,
                                },
                            ]}
                        />
                    );
                }
                return (
                    <View style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
                        <BlurView tint={isDarkMode ? 'dark' : 'light'} intensity={100} style={StyleSheet.absoluteFill} />
                    </View>
                );
            },
            tabBarInactiveTintColor: blurredColor,
            tabBarActiveTintColor: theme.primary.val,
            tabBarStyle: {
                backgroundColor: theme.background.val,
                borderTopWidth: isAndroid ? 0 : 1,
                borderTopColor: isDarkMode ? theme['$gray-800'].val : theme['$gray-600'].val,
                position: 'relative',
                elevation: 0,
            },
            tabBarIcon: ({ focused }) => {
                const icon = getDefaultTabIcon(route.name);

                return <FontAwesomeIcon icon={icon} size={isAndroid ? 18 : 20} color={focused ? focusedColor : blurredColor} />;
            },
            tabBarLabelStyle: {
                marginTop: isAndroid ? 4 : 15,
                fontSize: isAndroid ? 13 : 15,
            },
        };
    };
    return <Navigator screenOptions={screenOptions} />;
}
