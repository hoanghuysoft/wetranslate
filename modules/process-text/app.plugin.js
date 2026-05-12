const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Config plugin that adds ACTION_PROCESS_TEXT intent filter to the main activity.
 * This allows the app to appear in Android's text selection toolbar when users
 * select text in other apps.
 */
const withProcessText = (config) => {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    const application = manifest.manifest.application?.[0];

    if (!application) {
      console.warn('withProcessText: No application found in AndroidManifest');
      return config;
    }

    const activities = application.activity;
    if (!activities) {
      console.warn('withProcessText: No activities found');
      return config;
    }

    // Find the main activity
    const mainActivity = activities.find(
      (activity) =>
        activity.$?.['android:name'] === '.MainActivity' ||
        activity.$?.['android:name']?.includes('MainActivity')
    );

    if (!mainActivity) {
      console.warn('withProcessText: MainActivity not found');
      return config;
    }

    // Ensure intent-filter array exists
    if (!mainActivity['intent-filter']) {
      mainActivity['intent-filter'] = [];
    }

    // Check if PROCESS_TEXT intent filter already exists
    const hasProcessTextFilter = mainActivity['intent-filter'].some(
      (filter) =>
        filter.action?.some(
          (action) =>
            action.$?.['android:name'] === 'android.intent.action.PROCESS_TEXT'
        )
    );

    if (!hasProcessTextFilter) {
      // Add PROCESS_TEXT intent filter
      mainActivity['intent-filter'].push({
        action: [
          {
            $: {
              'android:name': 'android.intent.action.PROCESS_TEXT',
            },
          },
        ],
        category: [
          {
            $: {
              'android:name': 'android.intent.category.DEFAULT',
            },
          },
        ],
        data: [
          {
            $: {
              'android:mimeType': 'text/plain',
            },
          },
        ],
      });
    }

    return config;
  });
};

module.exports = withProcessText;
