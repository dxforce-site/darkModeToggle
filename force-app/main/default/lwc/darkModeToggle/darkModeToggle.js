/**
 * @description       : The Royal Brew - Ultimate Dark Mode Switcher
 */
import { LightningElement, api } from 'lwc';

export default class ThemeToggleUltimate extends LightningElement {
    // === 基本 ===
    @api colorRoot; @api colorText; @api colorBrand;
    @api colorBrandContrast; @api iconColorForeground;
    @api iconColorForegroundLight;

    // === 追加: その他 ===
    @api recListHeaderBg; @api recListRowHoverColor;
    @api flowSurfaceBg; @api globalBorder;

    // === テキスト ===
    @api textHead1; @api textHead2; @api textHead3;
    @api textHead4; @api textHead5; @api textHead6;
    @api textBody; @api textBodySmall;

    // === リンク ===
    @api linkText; @api linkTextHover;

    // === フォーム ===
    @api formLabel; @api formPlaceholder;
    @api formInputText; @api formInputTextFocus;
    @api formBg; @api formBgFocus;
    @api formBorder; @api formBorderFocus;
    @api checkBg; @api checkBgOn;
    @api checkBorder; @api checkBorderOn;

    // === ドロップダウン ===
    @api dropText; @api dropBg;
    @api dropTextHover; @api dropBgHover;
    @api dropBorder;

    // === ボタン (Pri/Sec/Ter) ===
    @api btnPriBg; @api btnPriBorder; @api btnPriText;
    @api btnPriBgHover; @api btnPriBorderHover; @api btnPriTextHover;
    @api btnPriBgFocus; @api btnPriBorderFocus; @api btnPriTextFocus;

    @api btnSecBg; @api btnSecBorder; @api btnSecText;
    @api btnSecBgHover; @api btnSecBorderHover; @api btnSecTextHover;
    @api btnSecBgFocus; @api btnSecBorderFocus; @api btnSecTextFocus;

    @api btnTerBg; @api btnTerBorder; @api btnTerText;
    @api btnTerBgHover; @api btnTerBorderHover; @api btnTerTextHover;
    @api btnTerBgFocus; @api btnTerBorderFocus; @api btnTerTextFocus;

    isDark = false;

    connectedCallback() {
        const savedTheme = localStorage.getItem('siteTheme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            this.isDark = true;
            this.applyTheme();
        }
    }

    handleToggleClick() {
        this.isDark = !this.isDark;
        this.applyTheme();
        localStorage.setItem('siteTheme', this.isDark ? 'dark' : 'light');
    }

    applyTheme() {
        const style = document.documentElement.style;
        const darkVars = this.getCssVariableMap();
        const darkKeys = Object.keys(darkVars);

        if (this.isDark) {
            // ダークモード設定
            darkKeys.forEach(key => {
                if (darkVars[key]) style.setProperty(key, darkVars[key]);
            });
            // 検索バー等のためのInput背景色強制適用スタイルを注入
            this.injectOverrideStyles();
        } else {
            // ダークモード設定解除
            darkKeys.forEach(key => {
                style.removeProperty(key);
            });

            // ライトモード設定（nullチェックしてから適用）
            const lightVars = this.getLightModeVars();
            Object.keys(lightVars).forEach(key => {
                if (lightVars[key]) {
                    style.setProperty(key, lightVars[key]);
                } else {
                    // 値がない場合は標準に戻すため削除
                    style.removeProperty(key);
                }
            });

            // 強制スタイルを削除
            const overrideStyle = document.getElementById('dxforce-style-overrides');
            if (overrideStyle) overrideStyle.remove();
        }
    }

    getLightModeVars() {
        return {
            '--slds-c-icon-color-foreground': this.iconColorForegroundLight,
            '--slds-c-icon-color-foreground-default': this.iconColorForegroundLight,
            '--dxp-g-neutral-3': this.iconColorForegroundLight
        };
    }

    /**
     * 標準コンポーネントのスタイル強制上書き用メソッド
     * - Input要素の背景色
     * - レコードリストのラッパー背景色
     * などを強制的にダークモード用変数に紐づけます
     */
    injectOverrideStyles() {
        if (document.getElementById('dxforce-style-overrides')) return;

        const cssRules = [];

        // 1. Input要素の背景色強制
        if (this.formBg) {
            cssRules.push(`
                input { 
                    background-color: var(--dxp-s-form-element-color-background) !important; 
                }
            `);
        }

        // 2. レコードリストヘッダー強制
        if (this.recListHeaderBg) {
            cssRules.push(`
                .record-list-table-wrapper,
                .forceListViewManagerHeader {
                    background-color: var(--dxp-c-record-list-column-header-background-color) !important;
                    --dxp-c-record-list-column-header-background-color: ${this.recListHeaderBg} !important;
                }
            `);
        }

        // 3. レコードリスト行ホバー強制
        if (this.recListRowHoverColor) {
            // SLDSのテーブルは tr ではなく td/th に背景色がつくことが多いため
            // セル単位で強制的に色を適用します
            cssRules.push(`
                tr:hover > td,
                tr:hover > th,
                .slds-table tbody tr:hover > td,
                .slds-table tbody tr:hover > th {
                    background-color: ${this.recListRowHoverColor} !important;
                    --dxp-c-record-list-table-row-hover-color: ${this.recListRowHoverColor} !important;
                }
            `);
        }

        // 4. HTML/Body 背景色透過・途切れ問題の解消
        // htmlタグ自体に背景色変数を適用し、100%を超えた部分もカバーさせる
        if (this.colorRoot) {
            cssRules.push(`
                html {
                    background-color: var(--dxp-g-root) !important;
                }
                body {
                    background-color: var(--dxp-g-root) !important;
                    min-height: 100vh !important; /* 画面いっぱいまで伸ばす */
                }
            `);
        }

        if (cssRules.length > 0) {
            const styleTag = document.createElement('style');
            styleTag.id = 'dxforce-style-overrides';
            styleTag.textContent = cssRules.join('\n');
            document.head.appendChild(styleTag);
        }
    }

    getCssVariableMap() {
        return {
            // --- 追加分 ---
            '--dxp-c-record-list-column-header-background-color': this.recListHeaderBg,
            '--dxp-c-record-list-table-row-hover-color': this.recListRowHoverColor,
            '--slds-g-color-surface-container-1': this.flowSurfaceBg,
            '--slds-g-color-border-1': this.globalBorder,

            // --- 基本 ---
            '--dxp-g-root': this.colorRoot,
            '--dxp-g-root-contrast': this.colorText,
            '--dxp-g-brand': this.colorBrand,
            '--dxp-g-brand-contrast': this.colorBrandContrast,
            '--slds-c-icon-color-foreground': this.iconColorForeground,
            '--slds-c-icon-color-foreground-default': this.iconColorForeground,
            '--dxp-g-neutral-3': this.iconColorForeground,

            // --- テキスト ---
            '--dxp-s-text-heading-extra-large-color': this.textHead1,
            '--dxp-s-text-heading-large-color': this.textHead2,
            '--dxp-s-text-heading-medium-color': this.textHead3,
            '--dxp-s-text-heading-small-color': this.textHead4,
            '--dxp-s-text-heading-extra-small-color': this.textHead5,
            '--dxp-s-text-heading-extra-extra-small-color': this.textHead6,
            '--dxp-s-body-text-color': this.textBody,
            '--dxp-s-body-small-text-color': this.textBodySmall,

            // --- リンク ---
            '--dxp-s-link-text-color': this.linkText,
            '--dxp-s-link-text-color-hover': this.linkTextHover,

            // --- フォーム ---
            '--dxp-s-form-element-label-color': this.formLabel,
            '--dxp-s-form-element-placeholder-text-color': this.formPlaceholder,
            '--dxp-s-form-element-text-color': this.formInputText,
            '--dxp-s-form-element-text-color-focus': this.formInputTextFocus,
            '--dxp-s-form-element-color-background': this.formBg,
            '--dxp-s-form-element-color-background-active': this.formBgFocus,
            '--dxp-s-form-element-color-border': this.formBorder,
            '--dxp-s-form-element-color-border-focus': this.formBorderFocus,
            '--dxp-s-form-checkbox-color-background': this.checkBg,
            '--dxp-s-form-checkbox-color-background-checked': this.checkBgOn,
            '--dxp-s-form-checkbox-color-border': this.checkBorder,
            '--dxp-s-form-checkbox-color-border-checked': this.checkBorderOn,

            // --- ドロップダウン ---
            '--dxp-s-dropdown-text-color': this.dropText,
            '--dxp-s-dropdown-color-background': this.dropBg,
            '--dxp-s-dropdown-text-color-hover': this.dropTextHover,
            '--dxp-s-dropdown-color-background-hover': this.dropBgHover,
            '--dxp-s-dropdown-color-border': this.dropBorder,

            // --- ボタン: Primary ---
            '--dxp-s-button-color': this.btnPriBg,
            '--dxp-s-button-border-color': this.btnPriBorder,
            '--dxp-s-button-color-contrast': this.btnPriText,
            '--dxp-s-button-color-hover': this.btnPriBgHover,
            '--dxp-s-button-border-color-hover': this.btnPriBorderHover,
            '--dxp-s-button-color-hover-contrast': this.btnPriTextHover,
            '--dxp-s-button-color-focus': this.btnPriBgFocus,
            '--dxp-s-button-border-color-focus': this.btnPriBorderFocus,
            '--dxp-s-button-color-focus-contrast': this.btnPriTextFocus,

            // --- ボタン: Secondary ---
            '--dxp-s-secondary-button-color': this.btnSecBg,
            '--dxp-s-secondary-button-border-color': this.btnSecBorder,
            '--dxp-s-secondary-button-text-color': this.btnSecText,
            '--dxp-s-secondary-button-color-hover': this.btnSecBgHover,
            '--dxp-s-secondary-button-border-color-hover': this.btnSecBorderHover,
            '--dxp-s-secondary-button-text-color-hover': this.btnSecTextHover,
            '--dxp-s-secondary-button-color-focus': this.btnSecBgFocus,
            '--dxp-s-secondary-button-border-color-focus': this.btnSecBorderFocus,
            '--dxp-s-secondary-button-text-color-focus': this.btnSecTextFocus,

            // --- ボタン: Tertiary ---
            '--dxp-s-tertiary-button-color': this.btnTerBg,
            '--dxp-s-tertiary-button-border-color': this.btnTerBorder,
            '--dxp-s-tertiary-button-text-color': this.btnTerText,
            '--dxp-s-tertiary-button-color-hover': this.btnTerBgHover,
            '--dxp-s-tertiary-button-border-color-hover': this.btnTerBorderHover,
            '--dxp-s-tertiary-button-text-color-hover': this.btnTerTextHover,
            '--dxp-s-tertiary-button-color-focus': this.btnTerBgFocus,
            '--dxp-s-tertiary-button-border-color-focus': this.btnTerBorderFocus,
            '--dxp-s-tertiary-button-text-color-focus': this.btnTerTextFocus
        };
    }
}