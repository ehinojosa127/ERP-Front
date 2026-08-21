import { computed, defineComponent } from 'vue'

import LoginForm from '@/views/auth/components/login-form/login-form.vue'
import LoginThemeToggle from '@/views/auth/components/login-theme-toggle/login-theme-toggle.vue'
import {
  APP_NAME,
  APP_TAGLINE,
  BRANDING,
} from '@/constants/branding.constant'

export default defineComponent({
  name: 'LoginView',

  components: {
    LoginForm,
    LoginThemeToggle,
  },

  setup() {
    const year = computed(() => new Date().getFullYear())

    return {
      year,
      APP_NAME,
      APP_TAGLINE,
      BRANDING,
    }
  },
})
