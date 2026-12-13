import { IconLink } from '../components/IconButton'
import { useI18n } from '../i18n/I18nProvider'

export function Help() {
  const { t, lang } = useI18n()

  const steps =
    lang === 'ja'
      ? [
          'ホームでアプリを追加し、Android / iPhone / Web を選びます。',
          '工程カードで着手・完了・予定日を記録し、ToDo とメモを使います。',
          'ドラッグでアプリや工程の順番を変えられます。',
          '分析で所要日数を振り返り、カレンダーで期間を確認します。',
          '設定から言語・外観・データの書き出し／読み込みができます。',
          'シェアボタンで進捗カード画像を共有できます。',
        ]
      : lang === 'es'
        ? [
            'Añade una app en Inicio y elige plataformas.',
            'Registra fechas, ToDos y notas en cada etapa.',
            'Reordena apps y etapas arrastrando.',
            'Revisa tiempos en Análisis y rangos en Calendario.',
            'Ajusta idioma, tema y copia de seguridad en Ajustes.',
            'Comparte una tarjeta de progreso con el botón Compartir.',
          ]
        : lang === 'zh'
          ? [
              '在主页添加应用并选择平台。',
              '在各阶段记录日期、待办和备注。',
              '可拖拽调整应用与阶段顺序。',
              '在分析查看耗时，在日历查看跨日进度。',
              '在设置中切换语言、外观并备份数据。',
              '用分享按钮生成进度卡片图片。',
            ]
          : [
              'Add an app on Home and choose platforms.',
              'Record start/complete/target dates, ToDos, and memos on stages.',
              'Drag to reorder apps and stages.',
              'Use Analysis for duration stats and Calendar for multi-day spans.',
              'Change language, theme, and backup data in Settings.',
              'Use Share to create a progress image card.',
            ]

  return (
    <div className="page help-page">
      <div className="page-header compact">
        <div className="title-row">
          <IconLink to="/settings" icon="arrow_back" label={t('back')} />
          <h1>{t('help.title')}</h1>
        </div>
      </div>
      <ol className="help-steps">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </div>
  )
}
