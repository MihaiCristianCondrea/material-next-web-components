/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** The permissions App Toolkit explains itself: the row's title and what it is for. */
const KNOWN_PERMISSIONS = {
  ACCESS_NETWORK_STATE: [
    'Access network state [ACCESS_NETWORK_STATE]',
    'Allows the app to check network connectivity and retrieve information about Wi-Fi, including enabled status and connected Wi-Fi device names.',
  ],
  AD_ID: [
    'Ad id [AD_ID]',
    "Allows the app to retrieve and use the advertising identifier associated with the user's device, providing personalized ads, measuring ad effectiveness, and showing ads on Android 13 or later devices.",
  ],
  BILLING: [
    'Billing [BILLING]',
    'Allows the app to use the Google Play Billing Library to handle in-app purchases and donations.',
  ],
  CHECK_LICENSE: [
    'Check license [CHECK_LICENSE]',
    'Allows the app to verify its compliance with the license agreement and enforce licensing terms to protect intellectual property.',
  ],
  FOREGROUND_SERVICE: [
    'Foreground service [FOREGROUND_SERVICE]',
    'Allows the app to create and use services that run in the foreground, giving them priority over other background processes and improving performance and reliability.',
  ],
  INTERNET: [
    'Internet [INTERNET]',
    'Allows the app to establish an internet connection to send error reports or check for updates.',
  ],
  POST_NOTIFICATIONS: [
    'Post notifications [POST_NOTIFICATIONS]',
    'Allows the app to display notifications on the devices with Android 13 or later.',
  ],
  WAKE_LOCK: [
    'Keep device awake [WAKE_LOCK]',
    'Allows the app to prevent the device from going to sleep, such as screen dimming or processor sleeping, during critical operations to ensure they complete without interruption. This is used sparingly to conserve battery.',
  ],
} satisfies Record<string, readonly [label: string, summary: string]>;

/**
 * Every word App Toolkit's own screens say, as its English string resources have them. An app replaces the ones it
 * overrides in Kotlin. `{version}` is filled in.
 */
export const TOOLKIT_STRINGS = {
  common: {
    ok: 'OK',
    cancel: 'Cancel',
    done: 'Done',
    tryAgain: 'Try again',
    loading: 'Loading',
    learnMore: 'Learn more',
    systemDefault: 'System default',
  },
  settings: {
    title: 'Settings',
    search: 'Search settings',
    noResults: 'No settings match your search',
    notifications: 'Notifications',
    notificationsSummary: 'Manage app notifications',
    display: 'Display',
    displaySummary: "Personalize your app's look and feel",
    privacy: 'Security & privacy',
    privacySummary: 'Manage your privacy settings',
    advanced: 'Advanced',
    advancedSummary: 'Explore more advanced settings',
    about: 'About',
    aboutSummary: 'Learn more about the app',
  },
  display: {
    appearance: 'Appearance',
    darkTheme: 'Dark theme',
    darkThemeSystem: 'Will turn on automatically by the system',
    darkThemeNever: 'Will never turn on automatically',
    dynamicColors: 'Dynamic colors',
    dynamicColorsSummary: 'Apply colors from wallpapers to the app theme',
    appBehavior: 'App behavior',
    bounceClick: 'Bounce click',
    bounceClickSummary:
      'Applies a subtle bounce animation to all clickable elements when clicked',
    navigation: 'Navigation',
    startupPage: 'Startup page',
    startupPageSummary:
      'Choose the screen to be displayed when the app starts.',
    startupPageSubtitle: 'Choose your preferred startup page',
    startupPageInfo:
      "Configures the initial screen presented to users upon launching the application. This setting influences the user's first interaction with the app and can be tailored to specific user segments or product goals.",
    bottomBarLabels: 'Show labels on bottom bar',
    bottomBarLabelsSummary:
      'Display item titles below icons in the bottom navigation bar',
    language: 'Language',
    languageSummary: 'Changes the language used in the app',
    languageTitle: 'Select language',
    languageSubtitle: 'Select your preferred language',
    languageInfo:
      'Personalize your experience with your preferred language. Any language changes you make take effect right away, ensuring a seamless experience in your chosen language',
  },
  theme: {
    title: 'Dark theme',
    palette: 'Color palette',
    colorSource: 'Color source',
    wallpaperColors: 'Wallpaper colors',
    wallpaperColor: 'Wallpaper color',
    otherColors: 'Other colors',
    mode: 'Theme mode',
    light: 'Light mode',
    lightSummary: 'Bright and energetic.',
    dark: 'Dark mode',
    darkSummary: 'Easy on the eyes.',
    system: 'Follow system mode',
    systemSummary: 'Matches your device.',
    amoled: 'AMOLED mode',
    amoledSummary: 'Deeper blacks for OLED screens.',
    info: "Dark theme leverages a deep background to significantly extend your battery life. To activate it, simply navigate to your Android's system manager and select your preferred theme in",
    infoLink: 'screen and display settings.',
    weather: 'Weather effect',
    weatherAutomatic: 'Automatic',
    weatherSnow: 'Snow',
    weatherRain: 'Rain',
    weatherOff: 'Off',
    weatherInfo:
      'Automatic lets snow fall while the Christmas palette is in use. Snow and rain fall with any palette.',
  },
  privacy: {
    privacy: 'Privacy',
    policy: 'Privacy policy',
    policySummary: 'View the policy that governs how your data is handled',
    terms: 'Terms of service',
    termsSummary: 'Review the terms you agree to when using this service',
    conduct: 'Code of conduct',
    conductSummary:
      'Understand the rules and guidelines for behavior within the service',
    permissions: 'Permissions',
    permissionsSummary: 'Manage the permissions granted to the service',
    ads: 'Ads',
    adsSummary: 'Control how your information is used to show relevant ads',
    diagnostics: 'Usage and diagnostics',
    diagnosticsSummary: 'Share data to help improve in-app experience',
    legal: 'Legal',
    notices: 'Legal notices',
    noticesSummary: 'View legal information about the service',
    license: 'License',
    licenseSummary: 'License details for open source software',
  },
  permissions: {
    normal: 'Normal',
    runtime: 'Runtime',
    other: 'Other permissions',
    empty: 'No permissions requested.',
    known: KNOWN_PERMISSIONS,
  },
  ads: {
    reduce: 'Reduce ads',
    personalized: 'Personalized ads',
    personalizedSummary:
      'Choose how ads are personalized for you based on your interests',
    info: 'See ads that are relevant to you. Manage the information used to show personalized ads based on your app activity. You can always turn off personalization here.',
  },
  diagnostics: {
    title: 'Usage and diagnostics',
    choices: 'Advanced privacy settings',
    choicesSummary: 'Choose what you share for analytics and advertising.',
    info: 'Help improve your experience by automatically sending diagnostic, device, and app usage data. This improves app performance, stability, and other enhancements. Some aggregate data also benefits the included apps.\n\nThis is general information about your device and how you use the apps, such as battery level, system and app activity, and errors. The data will be used to improve the apps.',
  },
  consent: {
    title: 'Privacy choices',
    tabConsent: 'Consent',
    tabDetails: 'Details',
    tabAbout: 'About',
    intro:
      'Your privacy matters. Before we collect any usage or advertising data, please choose the types of data you consent to. Your choices affect how we measure app performance, improve features, and tailor advertising, while still respecting your privacy.',
    introControl:
      "These choices help us comply with privacy standards like GDPR and CCPA while giving you control over how your data is used. You can change these settings later in the app's privacy preferences at any time.",
    learnMessage:
      "If you'd like to learn more about how your data is used and what each consent option means, check the documentation below.",
    learnLink: 'Learn more about consent and data usage',
    details:
      "Below you'll find more detailed controls for how your data is used across the app. Your choices here affect what information is collected, how it's stored, and how it may be shared with service providers such as Google, in accordance with applicable privacy standards and consent requirements.",
    analytics: 'Store analytics data',
    analyticsSummary:
      'Allows data collection for app usage analysis. Allow storing data such as app usage and visit duration to improve analytics and app performance.',
    adStorage: 'Store advertising data',
    adStorageSummary:
      'Permits storing data for advertising purposes. Enable storing data like device identifiers or cookies for measuring ad performance and showing relevant ads.',
    adUserData: 'Send data for ads',
    adUserDataSummary:
      'Allows sending user data for ads. Allow sending usage and device data to Google to support ad-related features such as conversions and campaign optimization.',
    adPersonalization: 'Personalized ads',
    adPersonalizationSummary:
      'Enables personalized advertising. Enable personalized ads based on your activity and preferences across Google services and apps.',
    provider: 'Learn more about this provider',
    aboutTitle: 'About consent and Firebase data usage',
    aboutFirebase:
      'In this app we use Firebase, a platform from Google that helps developers understand how an app is used, improve performance, and provide certain services like analytics. Firebase Analytics automatically collects information such as event usage, screen views, device properties, and other signals, but only if you grant consent for these types of data to be collected. If consent is not granted, Firebase will not log events or send data related to those categories.',
    aboutGoogle:
      'For detailed information about how Firebase and Google services handle data, and their respective privacy and security policies, please consult the official Firebase Privacy documentation and your regional privacy rights under laws like GDPR and CCPA.',
    allowAll: 'Allow all',
    confirm: 'Confirm choices',
    essentials: 'Allow essentials',
  },
  advanced: {
    errorReporting: 'Error reporting',
    bugReport: 'Bug report',
    bugReportSummary:
      "Send bug reports and feature requests to the app's GitHub repository issues page",
    storage: 'Storage',
    storageAndCache: 'Storage & cache',
    storageAndCacheSummary: 'Manage app storage and cache in Android settings.',
    developer: 'Developer',
    developerOptions: 'Developer options',
    developerOptionsSummary:
      'Test the start page, navigation layout and animations',
  },
  about: {
    app: 'App info',
    build: 'Application build version',
    toolkit: 'App Toolkit version',
    playServices: 'Google Play services version',
    licenses: 'Open source licenses',
    licensesSummary: 'License details for open source software',
    device: 'Device info',
    buildType: 'App build: Release',
    copied: 'Copied to clipboard',
    deviceCopied: 'Device info copied to clipboard',
    unlocked: 'Seasonal themes and developer options unlocked',
  },
  help: {
    title: 'Help',
    menu: 'Help & feedback',
    popular: 'Popular help resources',
    showMore: 'Show more',
    more: 'Need more help?',
    contact: 'Contact support',
    contactSummary: 'Share details to get help reaching your goal',
    feedback: 'Feedback',
    feedbackTitle: 'How would you like to share feedback?',
    request: 'Send feature request',
    requestSummary:
      'Suggest new ideas for any of our apps through the official form.',
    review: 'Leave a Google Play review',
    reviewSummary: 'Share your rating and help more users discover the app.',
    store: 'View in Google Play Store',
    versionInfo: 'Version info',
    version: 'Version {version}',
    beta: 'Beta program',
    copyright: 'Copyright ©2020-2026, Mihai-Cristian Condrea',
  },
  support: {
    title: 'Support the app',
    paid: 'Paid support',
    donations:
      'Any amount you donate helps keep the app running and improve features. Your generosity is appreciated.',
    nonPaid: 'Non-paid support',
    webAd: 'Web ad',
    thanks: 'Thank you for your donation.',
  },
  changelog: {
    title: 'App changelog',
    all: 'All releases',
    current: 'Current',
    empty: 'No new updates available.',
    loading: 'Fetching application changelog…',
    error: 'Unable to load the application changelog.',
  },
  onboarding: {
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    styleTitle: 'Choose your style',
    styleText: "Select how you'd like the app to look.",
    diagnosticsTitle: 'Help improve the app',
    diagnosticsText:
      'Allow the app to send anonymous usage data and crash reports. This information fixes bugs and makes your experience better. No personal information is ever collected.',
    reportingOn: 'Data reporting is active.',
    reportingOff: 'Data reporting is inactive.',
    details: 'Show detailed information',
    policyText:
      'Your privacy is important. The data is used only to fix bugs and improve features. For more details, review the privacy policy.',
    policyLink: 'Review the Privacy Policy',
    readyTitle: "You're all set.",
    readyText:
      "Thanks for personalizing your experience. You're now ready to explore all the features. Enjoy.",
  },
};

export type ToolkitStrings = typeof TOOLKIT_STRINGS;

/** Any of the strings, by page. */
export type ToolkitStringOverrides = {
  [Page in keyof ToolkitStrings]?: Partial<ToolkitStrings[Page]>;
};

export const toolkitStrings = (
  overrides: ToolkitStringOverrides = {}
): ToolkitStrings =>
  Object.fromEntries(
    Object.entries(TOOLKIT_STRINGS).map(([page, strings]) => [
      page,
      {...strings, ...overrides[page as keyof ToolkitStrings]},
    ])
  ) as ToolkitStrings;
