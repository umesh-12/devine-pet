import { Injectable } from '@angular/core';
import { OneSignal } from 'onesignal-ngx';
import { Subject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OneSignalService {

  private initialized = false;
  private initializing: Promise<void> | null = null;
  private initAttempted = false;
  private initError: unknown = null;

  // Real-time notification broadcast ko lagi RxJS Subject
  private notificationSubject = new Subject<any>();
  public onNotificationReceived$: Observable<any> = this.notificationSubject.asObservable();

  constructor(private oneSignal: OneSignal) {}

  // TODO: this list is a temporary unblock for local testing. Once the
  // admin frontend has a real deployed domain, add that domain here and
  // remove 'http://localhost:4200' so local dev builds can't silently
  // register as admin push targets in production.
  private readonly originAppIds: Record<string, string> = {
    'https://pets.codeinfinitynepal.com': 'a320a637-fe26-4694-bbc2-43dc677ba436',
    'http://localhost:4200': 'eb8837b3-6cbb-4309-95a8-dddf8411b2c7'
  };

  private get allowedOrigins(): string[] {
    return Object.keys(this.originAppIds);
  }

  private isAllowedOrigin(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    const allowed = this.allowedOrigins.includes(window.location.origin);

    if (!allowed) {
      console.warn(
        `[OneSignal] Blocked: window.location.origin is "${window.location.origin}", ` +
        `expected one of [${this.allowedOrigins.join(', ')}]. ` +
        `OneSignal will not initialize.`
      );
    }

    return allowed;
  }

  /**
   * Initialize OneSignal ONCE for the entire Angular application.
   */
  async initialize(): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    if (this.initialized) {
      return;
    }

    if (this.initAttempted && this.initError) {
      throw this.initError;
    }

    if (this.initializing) {
      return this.initializing;
    }

    this.initAttempted = true;
    this.initializing = this.initializeInternal();

    try {
      await this.initializing;
      this.initialized = true;

      // Real-time Push receive huna bittikai active subscriber haru lai emit garne listener setup
      this.setupNotificationListener();

      console.log('[OneSignal] Initialized successfully.');

    } catch (error) {

      this.initialized = false;
      this.initError = error;

      const message = error instanceof Error ? error.message : String(error);

      console.error('[OneSignal] Initialization failed:', error);

      if (message.includes('failed to load')) {
        console.warn(
          '[OneSignal] This usually means an ad blocker or privacy extension ' +
          '(uBlock Origin, Brave Shields, AdGuard, etc.) is blocking ' +
          'cdn.onesignal.com. Try Incognito with extensions off to confirm, ' +
          'then whitelist this domain in the blocker.'
        );
      }

      if (message.includes('Can only be used on')) {
        console.warn(
          '[OneSignal] Your OneSignal App ID is locked to a single site ' +
          'origin (set in the OneSignal dashboard under Settings > ' +
          'Push & In-App > Web > Site URL). This origin does not match ' +
          'it. For localhost, create a SEPARATE OneSignal App with its ' +
          'Site URL set to this origin and use that App ID here instead.'
        );
      }

      throw error;

    } finally {
      this.initializing = null;
    }
  }

  /**
   * Setup Real-time Notification listener for internal Subject.
   */
  private setupNotificationListener(): void {
    try {
      this.oneSignal.Notifications.addEventListener('foregroundWillDisplay', (event: any) => {
        const notification = event?.getNotification ? event.getNotification() : event?.notification;
        console.log('[OneSignal] Foreground Notification Event Received:', notification);
        this.notificationSubject.next(notification || event);
      });
    } catch (err) {
      console.error('[OneSignal] Error attaching foreground notification listener:', err);
    }
  }

  /**
   * Actual OneSignal initialization.
   */
  private async initializeInternal(): Promise<void> {

    const origin = window.location.origin;
    const appId = this.originAppIds[origin];

    if (!appId || appId.startsWith('PASTE_')) {
      throw new Error(
        `No OneSignal App ID configured for origin "${origin}". ` +
        `Add one to originAppIds.`
      );
    }

    console.log(
      `[OneSignal] Starting SDK initialization... (origin: ${origin})`
    );

    await this.oneSignal.init({
      appId,
      allowLocalhostAsSecureOrigin: true,
      notifyButton: {
        enable: false
      } as any
    });
  }

  /**
   * Login Admin or Customer.
   */
  async login(
    userId: number | string,
    role: 'admin' | 'customer'
  ): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    if (
      userId === null ||
      userId === undefined ||
      String(userId).trim() === ''
    ) {
      console.warn('[OneSignal] Login skipped: invalid userId.');
      return;
    }

    try {

      await this.initialize();

      const externalId = String(userId);

      console.log(
        `[OneSignal] Login started. UserID: ${externalId}, Role: ${role}`
      );

      await this.oneSignal.login(externalId);

      console.log('[OneSignal] Identity status:', {
        externalId: this.oneSignal.User.externalId,
        onesignalId: this.oneSignal.User.onesignalId,
        optedIn: this.oneSignal.User.PushSubscription.optedIn,
        subscriptionId: this.oneSignal.User.PushSubscription.id
      });

      await this.oneSignal.User.addTag('role', role);

      const tagsAfterAdd = await this.oneSignal.User.getTags();

      if (tagsAfterAdd?.['role'] !== role) {
        console.error(
          `[OneSignal] Tag verification FAILED after addTag(). ` +
          `Expected role="${role}", got:`, tagsAfterAdd
        );
      } else {
        console.log(
          `[OneSignal] Login successful. UserID: ${externalId}, Role: ${role}. ` +
          `Tag confirmed:`, tagsAfterAdd
        );
      }

    } catch (error) {

      console.error('[OneSignal] User login failed:', error);
    }
  }

  /**
   * Admin login.
   */
  async loginAdmin(
    userId: number | string
  ): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    await this.login(userId, 'admin');

    try {
      const subscribed = await this.ensureSubscription();

      if (subscribed) {
        console.log('[OneSignal] Admin subscription is active.');
      } else {
        console.warn(
          '[OneSignal] Admin subscription is NOT active — this admin ' +
          'will not receive push notifications until permission is granted.'
        );
      }
    } catch (error) {
      console.error('[OneSignal] Admin subscription setup failed:', error);
    }
  }

  async ensureSubscription(): Promise<boolean> {
    if (!this.isAllowedOrigin()) {
      return false;
    }

    try {
      await this.initialize();

      if (this.oneSignal.User.PushSubscription.optedIn === true) {
        return true;
      }

      const permissionGranted = await this.requestPermission();

      if (!permissionGranted) {
        console.warn('[OneSignal] Notification permission was not granted.');
        return false;
      }

      await this.oneSignal.User.PushSubscription.optIn();

      console.log('[OneSignal] Browser subscription enabled.');
      return true;
    } catch (error) {
      console.error('[OneSignal] Browser subscription setup failed:', error);
      return false;
    }
  }

  /**
   * Customer login.
   */
  async loginCustomer(
    userId: number | string
  ): Promise<void> {

    await this.login(userId, 'customer');
  }

  /**
   * Request browser notification permission.
   */
  async requestPermission(): Promise<boolean> {

    if (!this.isAllowedOrigin()) {
      return false;
    }

    try {

      await this.initialize();

      const permission =
        await this.oneSignal.Notifications.requestPermission();

      console.log('[OneSignal] Notification permission:', permission);

      return permission === true;

    } catch (error) {

      console.error('[OneSignal] Permission request failed:', error);

      return false;
    }
  }

  /**
   * Check notification permission.
   */
  async hasPermission(): Promise<boolean> {

    if (!this.isAllowedOrigin()) {
      return false;
    }

    try {

      await this.initialize();

      return this.oneSignal.Notifications.permission === true;

    } catch (error) {

      console.error('[OneSignal] Permission check failed:', error);

      return false;
    }
  }

  /**
   * Add/update OneSignal tag.
   */
  async addTag(
    key: string,
    value: string
  ): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    try {

      await this.initialize();

      await this.oneSignal.User.addTag(key, value);

      console.log(`[OneSignal] Tag added: ${key} = ${value}`);

    } catch (error) {

      console.error('[OneSignal] Failed to add tag:', error);
    }
  }

  /**
   * Remove OneSignal tag.
   */
  async removeTag(
    key: string
  ): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    try {

      await this.initialize();

      await this.oneSignal.User.removeTag(key);

      console.log(`[OneSignal] Tag removed: ${key}`);

    } catch (error) {

      console.error('[OneSignal] Failed to remove tag:', error);
    }
  }

  /**
   * Get current OneSignal tags.
   */
  async getTags(): Promise<any> {

    if (!this.isAllowedOrigin()) {
      return {};
    }

    try {

      await this.initialize();

      return await this.oneSignal.User.getTags();

    } catch (error) {

      console.error('[OneSignal] Failed to get tags:', error);

      return {};
    }
  }

  /**
   * Diagnostic snapshot.
   */
  async getDiagnostics(): Promise<{
    origin: string;
    isAllowedOrigin: boolean;
    initialized: boolean;
    permission: boolean;
    optedIn: boolean;
    onesignalId: string | null | undefined;
    subscriptionId: string | null | undefined;
    tags: any;
  }> {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const allowed = this.isAllowedOrigin();

    if (!allowed) {
      return {
        origin,
        isAllowedOrigin: false,
        initialized: false,
        permission: false,
        optedIn: false,
        onesignalId: undefined,
        subscriptionId: undefined,
        tags: {}
      };
    }

    await this.initialize();

    const diagnostics = {
      origin,
      isAllowedOrigin: true,
      initialized: this.initialized,
      permission: this.oneSignal.Notifications.permission === true,
      optedIn: this.oneSignal.User.PushSubscription.optedIn === true,
      onesignalId: this.oneSignal.User.onesignalId,
      subscriptionId: this.oneSignal.User.PushSubscription.id,
      tags: await this.oneSignal.User.getTags()
    };

    console.table(diagnostics);

    return diagnostics;
  }

  /**
   * Logout current OneSignal user.
   */
  async logout(): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    try {

      await this.initialize();

      try {

        await this.oneSignal.User.removeTag('role');

      } catch (error) {

        console.warn('[OneSignal] Unable to remove role tag:', error);
      }

      await this.oneSignal.logout();

      console.log('[OneSignal] Logout successful.');

    } catch (error) {

      console.error('[OneSignal] Logout failed:', error);
    }
  }

  /**
   * Foreground notification listener.
   */
  async addForegroundNotificationListener(
    callback: (event: any) => void
  ): Promise<void> {

    if (!this.isAllowedOrigin()) {
      return;
    }

    try {

      await this.initialize();

      this.oneSignal.Notifications.addEventListener(
        'foregroundWillDisplay',
        callback
      );

      console.log('[OneSignal] Foreground listener registered.');

    } catch (error) {

      console.error('[OneSignal] Foreground listener failed:', error);
    }
  }

  /**
   * Check local initialization state.
   */
  isInitialized(): boolean {
    return this.initialized;
  }
}
