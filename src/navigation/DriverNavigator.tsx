import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { Text, XStack } from 'tamagui';
import { config, toArray } from '../utils';
import { navigatorConfig } from '../utils/navigator-config';
import { getTheme } from '../utils/theme';
import { format } from 'date-fns';
import { PortalHost } from '@gorhom/portal';
import DriverDashboardScreen from '../screens/DriverDashboardScreen';
import DriverOrderManagementScreen from '../screens/DriverOrderManagementScreen';
import OrderScreen from '../screens/OrderScreen';
import EntityScreen from '../screens/EntityScreen';
import ProofOfDeliveryScreen from '../screens/ProofOfDeliveryScreen';
import DriverReportScreen from '../screens/DriverReportScreen';
import CreateIssueScreen from '../screens/CreateIssueScreen';
import EditIssueScreen from '../screens/EditIssueScreen';
import IssueScreen from '../screens/IssueScreen';
import CreateFuelReportScreen from '../screens/CreateFuelReportScreen';
import EditFuelReportScreen from '../screens/EditFuelReportScreen';
import FuelReportScreen from '../screens/FuelReportScreen';
import ChatHomeScreen from '../screens/ChatHomeScreen';
import ChatChannelScreen from '../screens/ChatChannelScreen';
import ChatParticipantsScreen from '../screens/ChatParticipantsScreen';
import CreateChatChannelScreen from '../screens/CreateChatChannelScreen';
import DriverProfileScreen from '../screens/DriverProfileScreen';
import DriverAccountScreen from '../screens/DriverAccountScreen';
import DriverLayout from '../layouts/DriverLayout';
import { DriverNavigatorOptions, ReportDateHeader } from './DriverNavigatorOptions';
import BackButton from '../components/BackButton';
import HeaderButton from '../components/HeaderButton';
import Badge from '../components/Badge';

function createTabScreens() {
    const tabs = toArray(navigatorConfig('driverNavigator.tabs', 'DriverDashboardTab,DriverTaskTab,DriverReportTab,DriverChatTab,DriverAccountTab'));
    const screens = {
        DriverDashboardTab: {
            screen: DriverDashboardTab,
            options: {
                tabBarLabel: config('DRIVER_DASHBOARD_TAB_LABEL', 'Dash'),
            },
        },
        DriverTaskTab: {
            screen: DriverTaskTab,
            options: { tabBarLabel: config('DRIVER_ORDER_TAB_LABEL', 'Orders') },
        },
        DriverReportTab: {
            screen: DriverReportTab,
            options: () => {
                return {
                    tabBarLabel: config('DRIVER_REPORT_TAB_LABEL', 'Reports'),
                };
            },
        },
        DriverChatTab: {
            screen: DriverChatTab,
            options: { tabBarLabel: config('DRIVER_CHAT_TAB_LABEL', 'Chat') },
        },
        DriverAccountTab: {
            screen: DriverAccountTab,
            options: () => {
                return {
                    tabBarLabel: config('DRIVER_ACCOUNT_TAB_LABEL', 'Account'),
                };
            },
        },
    };

    const screenTabs = {};
    for (let i = 0; i < tabs.length; i++) {
        const tab = tabs[i];
        if (tab) {
            screenTabs[tab] = screens[tab];
        }
    }

    return screenTabs;
}

const DriverDashboardTab = createNativeStackNavigator({
    initialRouteName: 'DriverDashboard',
    screens: {
        DriverDashboard: {
            screen: DriverDashboardScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
    },
});

const DriverTaskTab = createNativeStackNavigator({
    initialRouteName: 'DriverOrderManagement',
    screens: {
        DriverOrderManagement: {
            screen: DriverOrderManagementScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
        Order: {
            screen: OrderScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
        OrderModal: {
            screen: OrderScreen,
            options: ({ route, navigation }) => {
                const order = route.params.order;
                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => (
                        <Text color='$textPrimary' fontSize={20} fontWeight='bold' numberOfLines={1}>
                            {order.id}
                        </Text>
                    ),
                    headerRight: () => <HeaderButton icon={faTimes} onPress={() => navigation.goBack()} />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
        Entity: {
            screen: EntityScreen,
            options: ({ route, navigation }) => {
                const params = route.params ?? {};
                const entity = params.entity;

                return {
                    headerTitle: '',
                    headerShown: true,
                    headerLeft: () => (
                        <Text color='$textPrimary' fontSize={20} fontWeight='bold' numberOfLines={1}>
                            {entity.name ?? entity.tracking_number.tracking_number}
                        </Text>
                    ),
                    headerRight: () => (
                        <XStack alignItems='center' space='$2'>
                            <Badge status={entity.tracking_number.status_code.toLowerCase()} />
                            <HeaderButton icon={faTimes} onPress={() => navigation.goBack()} />
                        </XStack>
                    ),
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                    presentation: 'modal',
                };
            },
        },
        ProofOfDelivery: {
            screen: ProofOfDeliveryScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
    },
});

const DriverReportTab = createNativeStackNavigator({
    initialRouteName: 'DriverReport',
    screens: {
        DriverReport: {
            screen: DriverReportScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
        CreateFuelReport: {
            screen: CreateFuelReportScreen,
            options: ({ navigation }) => {
                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => (
                        <Text color='$textPrimary' fontSize={20} fontWeight='bold'>
                            Create a new Fuel Report
                        </Text>
                    ),
                    headerRight: () => <HeaderButton icon={faTimes} onPress={() => navigation.goBack()} />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
        EditFuelReport: {
            screen: EditFuelReportScreen,
            options: ({ route, navigation }) => {
                const params = route.params || {};
                const fuelReport = params.fuelReport;

                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => (
                        <Text color='$textPrimary' fontSize={18} fontWeight='bold' numberOfLines={1}>
                            Edit Fuel Report from {format(new Date(fuelReport.created_at), 'MMM dd, yyyy HH:mm')}
                        </Text>
                    ),
                    headerRight: () => <HeaderButton icon={faTimes} onPress={() => navigation.goBack()} />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
        FuelReport: {
            screen: FuelReportScreen,
            options: () => {
                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => <ReportDateHeader resource='fuelReport' />,
                    headerRight: () => <PortalHost name='FuelReportScreenHeaderRightPortal' />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
        CreateIssue: {
            screen: CreateIssueScreen,
            options: ({ navigation }) => {
                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => (
                        <Text color='$textPrimary' fontSize={20} fontWeight='bold'>
                            Create a new Issue
                        </Text>
                    ),
                    headerRight: () => <HeaderButton icon={faTimes} onPress={() => navigation.goBack()} />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
        EditIssue: {
            screen: EditIssueScreen,
            options: ({ route, navigation }) => {
                const params = route.params || {};
                const issue = params.issue;

                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => (
                        <Text color='$textPrimary' fontSize={18} fontWeight='bold' numberOfLines={1}>
                            Edit Issue from {format(new Date(issue.created_at), 'MMM dd, yyyy HH:mm')}
                        </Text>
                    ),
                    headerRight: () => <HeaderButton icon={faTimes} onPress={() => navigation.goBack()} />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
        Issue: {
            screen: IssueScreen,
            options: () => {
                return {
                    presentation: 'modal',
                    headerTitle: '',
                    headerLeft: () => <ReportDateHeader resource='issue' />,
                    headerRight: () => <PortalHost name='IssueScreenHeaderRightPortal' />,
                    headerStyle: {
                        backgroundColor: getTheme('background'),
                        headerTintColor: getTheme('borderColor'),
                    },
                };
            },
        },
    },
});

const DriverChatTab = createNativeStackNavigator({
    initialRouteName: 'ChatHome',
    screens: {
        ChatHome: {
            screen: ChatHomeScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
        ChatChannel: {
            screen: ChatChannelScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
        ChatParticipants: {
            screen: ChatParticipantsScreen,
            options: () => {
                return {
                    headerShown: false,
                    presentation: 'modal',
                };
            },
        },
        CreateChatChannel: {
            screen: CreateChatChannelScreen,
            options: () => {
                return {
                    headerShown: false,
                    presentation: 'modal',
                };
            },
        },
    },
});

const DriverAccountTab = createNativeStackNavigator({
    initialRouteName: 'DriverProfile',
    screens: {
        DriverProfile: {
            screen: DriverProfileScreen,
            options: () => {
                return {
                    headerShown: false,
                };
            },
        },
        DriverAccount: {
            screen: DriverAccountScreen,
            options: ({ navigation }) => {
                return {
                    title: '',
                    headerTransparent: true,
                    headerShadowVisible: false,
                    headerLeft: () => {
                        return <BackButton onPress={() => navigation.goBack()} />;
                    },
                };
            },
        },
    },
});

const DriverNavigator = createBottomTabNavigator({
    layout: DriverLayout,
    screens: createTabScreens(),
}).with(DriverNavigatorOptions);

export default DriverNavigator;
