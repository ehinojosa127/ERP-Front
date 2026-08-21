import { computed, defineComponent, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import VIcon from '@/components/base/icon/VIcon.vue'
import { auth } from '@/composables/auth/auth.composable'
import { layout } from '@/composables/ui/layout.composable'
import { theme } from '@/composables/settings/theme.composable'
import { APP_NAME } from '@/constants/branding.constant'
import { ROUTES } from '@/router/routes.constants'

interface HistoryState {
  back?: string | null
}

function hasNavigableHistory(): boolean {
  const state = window.history.state as HistoryState | null

  return typeof state?.back === 'string' && state.back.length > 0
}

export default defineComponent({
  name: 'AppTopBanner',

  components: {
    RouterLink,
    VIcon,
  },

  setup() {
    const route = useRoute()
    const router = useRouter()
    const { user, logout } = auth()
    const { isDark, toggleTheme } = theme()
    const { openMobileSidebar } = layout()

    const canGoBack = ref(false)
    const isProfileMenuOpen = ref(false)
    const isLoggingOut = ref(false)

    watch(
      () => route.fullPath,
      () => {
        canGoBack.value = hasNavigableHistory()
        isProfileMenuOpen.value = false
      },
      { immediate: true },
    )

    const pageTitle = computed(() => route.meta.title ?? APP_NAME)

    const userInitials = computed(() => {
      const username = user.value?.username ?? ''

      return username.slice(0, 2).toUpperCase() || '--'
    })

    const avatarUrl = computed(() => user.value?.avatarUrl ?? null)

    function goBack(): void {
      if (canGoBack.value) {
        router.back()
        return
      }

      void router.push({ name: ROUTES.DASHBOARD.NAME })
    }

    function toggleProfileMenu(): void {
      isProfileMenuOpen.value = !isProfileMenuOpen.value
    }

    function closeProfileMenu(): void {
      isProfileMenuOpen.value = false
    }

    async function handleLogout(): Promise<void> {
      if (isLoggingOut.value) {
        return
      }

      isProfileMenuOpen.value = false
      isLoggingOut.value = true

      try {
        await logout()
        await router.push({ name: ROUTES.AUTH.LOGIN.NAME })
      } finally {
        isLoggingOut.value = false
      }
    }

    return {
      user,
      avatarUrl,
      pageTitle,
      userInitials,
      canGoBack,
      goBack,
      isDark,
      toggleTheme,
      openMobileSidebar,
      isProfileMenuOpen,
      toggleProfileMenu,
      closeProfileMenu,
      isLoggingOut,
      handleLogout,
      settingsRouteName: ROUTES.SETTINGS.NAME,
    }
  },
})
