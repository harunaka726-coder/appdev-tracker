import type { Platform, StageTemplate } from '../types'

export const STAGE_TEMPLATES: Record<Platform, StageTemplate[]> = {
  android: [
    { stageKey: 'android_planning', stageName: '企画・実装', sortOrder: 1 },
    { stageKey: 'android_build_test', stageName: 'ビルド・内部テスト', sortOrder: 2 },
    { stageKey: 'android_closed_test', stageName: 'クローズドテスト', sortOrder: 3 },
    {
      stageKey: 'android_access_review',
      stageName: '運用アクセス申請・審査',
      sortOrder: 4,
    },
    { stageKey: 'android_release', stageName: '本番リリース', sortOrder: 5 },
  ],
  ios: [
    { stageKey: 'ios_planning', stageName: '企画・実装', sortOrder: 1 },
    { stageKey: 'ios_testflight', stageName: 'TestFlight', sortOrder: 2 },
    {
      stageKey: 'ios_asc_review',
      stageName: 'App Store Connect提出・審査',
      sortOrder: 3,
    },
    { stageKey: 'ios_publish', stageName: '公開', sortOrder: 4 },
  ],
  web: [
    { stageKey: 'web_planning', stageName: '企画・実装', sortOrder: 1 },
    { stageKey: 'web_build_deploy', stageName: 'ビルド・デプロイ', sortOrder: 2 },
    {
      stageKey: 'web_domain_ssl',
      stageName: 'ドメイン・SSL・公開設定',
      sortOrder: 3,
    },
  ],
}
