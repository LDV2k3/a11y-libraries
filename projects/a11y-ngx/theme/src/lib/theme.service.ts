import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ThemeRootService } from './theme.service.root';

import { ERROR_SERVICE_PROVIDED_MORE_THAN_ONCE } from './theme.errors';

import type { Theme, ThemeNull } from './theme.type.private';

@Injectable({ providedIn: 'root' })
export class ThemeService {
    /** @description The current theme. */
    get theme(): Theme {
        return this.rootService.theme$.value;
    }

    /** @description Sets the desired theme. */
    set theme(newTheme: Theme | 'auto') {
        const theme: ThemeNull = !newTheme || newTheme === 'auto' ? null : newTheme;
        this.rootService.saveTheme(theme);
    }

    /** @description Emits whenever the theme changes. */
    get theme$(): BehaviorSubject<Theme> {
        return this.rootService.theme$;
    }

    private readonly rootService: ThemeRootService = inject(ThemeRootService);
    private readonly parentService: ThemeService | null = inject(ThemeService, { optional: true, skipSelf: true });

    constructor() {
        if (this.parentService) throw Error(ERROR_SERVICE_PROVIDED_MORE_THAN_ONCE('ThemeService'));
    }
}
