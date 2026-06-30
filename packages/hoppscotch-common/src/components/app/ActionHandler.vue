<template>
  <AppShortcuts :show="showShortcuts" @close="showShortcuts = false" />
  <AppShare :show="showShare" @hide-modal="showShare = false" />
  <FirebaseLogin v-if="showLogin" @hide-modal="showLogin = false" />
  <InstanceSwitcher
    v-if="showInstanceSwitcher"
    @hide-modal="showInstanceSwitcher = false"
  />
  <HttpResponseInterface
    v-if="isDrawerOpen"
    :show="isDrawerOpen"
    @close="isDrawerOpen = false"
  />
</template>

<script setup lang="ts">
import axios from "axios"
import { useService } from "dioc/vue"
import { ref } from "vue"
import { defineActionHandler } from "~/helpers/actions"
import { setYasoonAuthUser } from "~/helpers/yasoonAuth"
import { platform } from "~/platform"
import { PersistenceService } from "~/services/persistence"

const BACKEND_API_URL =
  import.meta.env.VITE_BACKEND_API_URL ?? "https://api.hoppscotch.io/v1"

const msalConfig = {
  auth: {
    clientId: "d5953f6b-d93f-4d03-a95d-d39e9c96d842",
    authority:
      "https://login.microsoftonline.com/0e7219f7-4c4d-47e7-b98a-7b9b9de02b80",
    redirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
}

const apiConfig = {
  scopes: [
    "api://d5953f6b-d93f-4d03-a95d-d39e9c96d842/Access.CustomerInstance",
  ],
}

const loginRequest = {
  scopes: ["openid", "profile"],
}

const showShortcuts = ref(false)
const showShare = ref(false)
const showLogin = ref(false)
const showInstanceSwitcher = ref(false)
const isDrawerOpen = ref(false)
const persistenceService = useService(PersistenceService)

defineActionHandler("flyouts.keybinds.toggle", () => {
  showShortcuts.value = !showShortcuts.value
})

defineActionHandler("modals.share.toggle", () => {
  showShare.value = !showShare.value
})

defineActionHandler("modals.login.toggle", async () => {
  if (!window.msal) {
    showLogin.value = !showLogin.value
    return
  }

  const msalClient = new window.msal.PublicClientApplication(msalConfig)
  const currentAccounts = msalClient.getAllAccounts()

  const account =
    currentAccounts[0] ?? (await msalClient.loginPopup(loginRequest)).account

  if (!account?.username) return

  const tokenResponse = await msalClient.acquireTokenPopup({
    scopes: [...apiConfig.scopes],
    account: msalClient.getAccountByUsername(account.username) ?? account,
  })

  await axios.post(
    `${BACKEND_API_URL}/auth/yasoon`,
    {
      email: account.username,
      name: account.name,
      accessToken: tokenResponse.accessToken,
    },
    { withCredentials: true }
  )

  await setYasoonAuthUser(
    persistenceService,
    account,
    tokenResponse.accessToken
  )

  await platform.auth.performAuthInit()
})

defineActionHandler("modals.instance-switcher.toggle", () => {
  showInstanceSwitcher.value = !showInstanceSwitcher.value
})

defineActionHandler("response.schema.toggle", () => {
  isDrawerOpen.value = !isDrawerOpen.value
})
</script>
