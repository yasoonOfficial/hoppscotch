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
import { ref } from "vue"
import { defineActionHandler } from "~/helpers/actions"

const msalConfig = {
  auth: {
    clientId: "d5953f6b-d93f-4d03-a95d-d39e9c96d842",
    authority:
      "https://login.microsoftonline.com/0e7219f7-4c4d-47e7-b98a-7b9b9de02b80",
    redirectUri: "https://hop.yasoon.org",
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

  window.PROXY_ACCESS_TOKEN = tokenResponse.accessToken
})

defineActionHandler("modals.instance-switcher.toggle", () => {
  showInstanceSwitcher.value = !showInstanceSwitcher.value
})

defineActionHandler("response.schema.toggle", () => {
  isDrawerOpen.value = !isDrawerOpen.value
})
</script>
