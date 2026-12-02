// SPDX-License-Identifier: MIT

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import type {Lightbox} from 'resource:///org/gnome/shell/ui/lightbox.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as MessageTray from 'resource:///org/gnome/shell/ui/messageTray.js';

// The parts of ScreenShield (js/ui/screenShield.js) used here; the underscored
// ones are private
interface ScreenShield {
    readonly locked: boolean;
    readonly active: boolean;
    _longLightbox: Lightbox;
    _lockScreenState: MessageTray.State;
    _setActive(active: boolean): void;
}

export default class Fix9553Extension extends Extension {
    private _shield: ScreenShield | null = null;

    override enable() {
        this._shield = Main.screenShield as ScreenShield | null;
        this._shield?._longLightbox.connectObject('notify::active',
            () => this._onLongLightbox(), this);
        this._onLongLightbox();
    }

    override disable() {
        // The extension also runs in the unlock-dialog session mode, because
        // the bug it fixes happens while the screen is locked.
        this._shield?._longLightbox.disconnectObject(this);
        this._shield = null;
    }

    // Runs after ScreenShield's own handler, which calls activate(false). That
    // does not activate a lock screen that is already shown, so a lock whose
    // short fade was interrupted by input never becomes active (gnome-shell#9553).
    private _onLongLightbox() {
        const shield = this._shield;
        if (!shield?._longLightbox.active || !shield.locked || shield.active ||
            shield._lockScreenState !== MessageTray.State.SHOWN)
            return;

        console.log(`${this.uuid}: the lock screen went idle without becoming active, activating it (gnome-shell#9553)`);
        shield._setActive(true);
    }
}
