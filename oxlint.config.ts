import oxlint from '@mzwing/oxc-config'

export default oxlint({
  type: 'lib',
  typescript: true,
  antislop: true,
  rules: {
    'antfu/no-top-level-await': 'off',
    'no-console': 'off',
  },
})
