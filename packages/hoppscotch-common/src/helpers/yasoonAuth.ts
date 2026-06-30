import { BehaviorSubject } from "rxjs"
import { HoppUser } from "~/platform/auth"
import { PersistenceService } from "~/services/persistence"

type YasoonAccount = {
  username?: string
  name?: string
}

const YASOON_AUTH_STORAGE_KEY = "yasoon_auth_user"
const yasoonAuthUser$ = new BehaviorSubject<HoppUser | null>(null)

export const getYasoonAuthUserStream = () => yasoonAuthUser$

export const getYasoonAuthUser = () => yasoonAuthUser$.value

const applyYasoonAuthUser = (user: HoppUser | null) => {
  if (typeof window !== "undefined" && user?.accessToken) {
    window.PROXY_ACCESS_TOKEN = user.accessToken
  } else if (typeof window !== "undefined") {
    delete window.PROXY_ACCESS_TOKEN
  }

  yasoonAuthUser$.next(user)
}

export const loadYasoonAuthUser = async (
  persistenceService: PersistenceService
) => {
  const storedUser = await persistenceService.getLocalConfig(
    YASOON_AUTH_STORAGE_KEY
  )

  if (!storedUser) return

  try {
    applyYasoonAuthUser(JSON.parse(storedUser) as HoppUser)
  } catch {
    await persistenceService.removeLocalConfig(YASOON_AUTH_STORAGE_KEY)
    applyYasoonAuthUser(null)
  }
}

export const setYasoonAuthUser = async (
  persistenceService: PersistenceService,
  account: YasoonAccount,
  accessToken: string
) => {
  const email = account.username ?? null
  const user: HoppUser = {
    uid: account.username ?? "yasoon-msal-user",
    displayName: account.name ?? account.username ?? "yasoon user",
    email,
    photoURL: null,
    provider: "microsoft.com",
    accessToken,
    emailVerified: true,
  }

  await persistenceService.setLocalConfig(
    YASOON_AUTH_STORAGE_KEY,
    JSON.stringify(user)
  )
  applyYasoonAuthUser(user)
}

export const clearYasoonAuthUser = async (
  persistenceService: PersistenceService
) => {
  await persistenceService.removeLocalConfig(YASOON_AUTH_STORAGE_KEY)

  applyYasoonAuthUser(null)
}
