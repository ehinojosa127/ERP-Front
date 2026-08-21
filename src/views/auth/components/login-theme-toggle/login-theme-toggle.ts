import { defineComponent } from 'vue'

import VIcon from '@/components/base/icon/VIcon.vue'
import { theme } from '@/composables/settings/theme.composable'

export default defineComponent({
  name: 'LoginThemeToggle',

  components: {
    VIcon,
  },

  setup() {
    const { isDark, toggleTheme } = theme()

    return {
      isDark,
      toggleTheme,
    }
  },
})
