import { computed, defineComponent, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import VIcon from '@/components/base/icon/VIcon.vue'
import { permissions } from '@/composables/auth/permissions.composable'
import { layout } from '@/composables/ui/layout.composable'
import {
  APP_NAME,
  APP_TAGLINE,
  BRANDING,
} from '@/constants/branding.constant'
import {
  SIDEBAR_SECTIONS,
  type NavigationItem,
  type NavigationSection,
} from '@/constants/navigation.constant'

const LG_BREAKPOINT_PX = 1024

export default defineComponent({
  name: 'AppSidebar',

  components: {
    RouterLink,
    VIcon,
  },

  setup() {
    const route = useRoute()
    const { hasPermissions } = permissions()
    const {
      isSidebarCollapsed,
      isMobileSidebarOpen,
      toggleSidebar,
      closeMobileSidebar,
    } = layout()

    const isDesktop = ref(
      typeof window !== 'undefined' ? window.innerWidth >= LG_BREAKPOINT_PX : true,
    )

    function syncViewport(): void {
      isDesktop.value = window.innerWidth >= LG_BREAKPOINT_PX
      if (isDesktop.value) {
        closeMobileSidebar()
      }
    }

    onMounted(() => {
      syncViewport()
      window.addEventListener('resize', syncViewport)
    })

    onUnmounted(() => {
      window.removeEventListener('resize', syncViewport)
    })

    const isDesktopCollapsed = computed(
      () => isDesktop.value && isSidebarCollapsed.value,
    )

    const sections = computed<NavigationSection[]>(() =>
      SIDEBAR_SECTIONS.map((section) => ({
        title: section.title,
        items: section.items.filter((item) => {
          if (!item.permissions) {
            return true
          }

          return hasPermissions(item.permissions)
        }),
      })).filter((section) => section.items.length > 0),
    )

    const collapseIcon = computed(() =>
      isSidebarCollapsed.value ? 'chevron-right' : 'chevron-left',
    )

    const collapseLabel = computed(() =>
      isSidebarCollapsed.value ? 'Expandir menú' : 'Contraer menú',
    )

    function isActive(item: NavigationItem): boolean {
      return route.name === item.routeName
    }

    return {
      sections,
      isActive,
      isSidebarCollapsed,
      isDesktopCollapsed,
      isMobileSidebarOpen,
      toggleSidebar,
      closeMobileSidebar,
      collapseIcon,
      collapseLabel,
      appName: APP_NAME,
      appTagline: APP_TAGLINE,
      brandLogo: BRANDING.logo,
    }
  },
})
