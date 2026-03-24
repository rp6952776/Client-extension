/**
 * TicketFlow Theme CX — Global JS
 * Self-contained: injects all CSS + DOM via JS only
 */
(function () {
  'use strict';

  var HOME_URL               = 'http://localhost:8080/group/guest/cx';
  var EMPLOYEE_DASHBOARD_URL = 'http://localhost:8080/group/guest/employee';
  var LOGOUT_URL             = '/c/portal/logout';

  /* ────────────────────────────────────────────
     ROLE DETECTION
     Priority order:
       1. Liferay.ThemeDisplay.getUserRoles()
       2. Liferay.currentUser / Liferay.user roles array
       3. isAdmin() DOM/ThemeDisplay fallback
  ──────────────────────────────────────────── */

  /* Returns true if the current user has the "Customer" role */
  function isCustomerRole() {
    var path = window.location.pathname.toLowerCase();
    var url  = window.location.href.toLowerCase();

    /* Detect customer pages */
    if (path.includes('/cx') || url.includes('customer')) {
      return true;
    }

    return false;
  }

  /* ── Detect admin ── */
  function isAdmin() {
    try {
      if (window.Liferay && Liferay.ThemeDisplay) {
        if (Liferay.ThemeDisplay.isOmniadmin &&
            Liferay.ThemeDisplay.isOmniadmin()) return true;
        if (Liferay.ThemeDisplay.isGroupAdmin &&
            Liferay.ThemeDisplay.isGroupAdmin()) return true;
        if (Liferay.ThemeDisplay.isGroupOwner &&
            Liferay.ThemeDisplay.isGroupOwner()) return true;
      }
    } catch (e) {}
    return !!(document.querySelector('#ControlMenu') ||
              document.querySelector('.cadmin') ||
              document.querySelector('.control-menu-container'));
  }

  /* ── Detect edit mode ── */
  function isEditMode() {
    return document.body.classList.contains('has-edit-mode-menu') ||
           document.body.classList.contains('controls-visible') ||
           window.location.search.indexOf('p_l_mode=edit') !== -1;
  }

  /* ── Detect login page ── */
  function isLoginPage() {
    var search = window.location.search;
    var path   = window.location.pathname;
    if (path.indexOf('/web/guest/login') !== -1) return true;
    if (path.indexOf('login') !== -1 && path.indexOf('guest') !== -1) return true;
    if (search.indexOf('com_liferay_login') !== -1) return true;
    if (search.indexOf('mvcRenderCommandName=%2Flogin') !== -1) return true;
    if (search.indexOf('p_p_id=com_liferay_login_web') !== -1) return true;
    var bc = document.body.className;
    if (bc.indexOf('page-login') !== -1) return true;
    if (bc.indexOf('portlet-login') !== -1) return true;
    if (document.querySelector('.sign-in-form')) return true;
    if (document.querySelector('.login-container')) return true;
    if (document.querySelector('[id*="loginForm"]')) return true;
    if (document.querySelector('[id*="_com_liferay_login"]')) return true;
    return false;
  }

  /* ── Inject all styles ── */
  function injectStyles() {
    if (document.getElementById('tf-styles')) return;
    var style = document.createElement('style');
    style.id = 'tf-styles';
    style.textContent = [
      "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');",

      ':root{--tf-bg:#0a0c10;--tf-surface:#10131a;--tf-border:rgba(255,255,255,0.07);--tf-accent:#5b6cf9;--tf-accent2:#06d6a0;--tf-text:#e8eaf0;--tf-muted:#7a7f96;--tf-h:56px;}',

      '*,*::before,*::after{box-sizing:border-box;}',

      'html,body{margin:0!important;padding:0!important;background:#0a0c10!important;color:#e8eaf0;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;}',

      '.site-header,header.navbar,.navbar-default,.navbar-expand-md,#banner,.portlet-header,.portlet-topper,.portlet-title,.dockbar,nav.breadcrumb-container,.breadcrumb-bar,.breadcrumb,.nav-menu,.navbar-collapse,.site-navigation,#navigation,.portlet-header-bar,section.portlet>.portlet-header,.header-search-bar,.search-bar-portlet-bar,footer,#footer,.footer{display:none!important;}',

      '#ControlMenu,.control-menu-container,.cadmin .control-menu-nav{display:none!important;}',

      'body.has-control-menu #wrapper,body.has-control-menu{padding-top:0!important;margin-top:0!important;}',

      '#wrapper,#main-content,.content-wrapper,#content,.portlet-layout,.portlet-layout-row,.portlet-column,.portlet-boundary,.portlet-content,.portlet-body,.portlet-column-content,[class*="col-"]{margin:0!important;padding:0!important;border:none!important;background:transparent!important;box-shadow:none!important;max-width:100%!important;width:100%!important;}',
      '#main-content>*,#content>*{margin-top:0!important;padding-top:0!important;}',
      '.portlet-layout[style*="padding"]{padding:0!important;}',
      '.portlet-layout[style*="margin"]{margin:0!important;}',

      '#main-content,#content{padding-top:var(--tf-h)!important;background:#0a0c10!important;}',

      'body::before{content:"";position:fixed;top:0;left:0;right:0;height:var(--tf-h);background:rgba(10,12,16,0.95);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid rgba(255,255,255,0.07);z-index:9000;}',

      '#tf-logo-btn{position:fixed;top:0;right:20px;height:var(--tf-h);display:flex;align-items:center;gap:10px;z-index:9002;cursor:pointer;background:none;border:none;padding:0 8px;border-radius:10px;transition:background 0.2s;}',
      '#tf-logo-btn:hover{background:rgba(255,255,255,0.06);}',
      '#tf-logo-btn .tf-icon{width:32px;height:32px;background:linear-gradient(135deg,#5b6cf9,#06d6a0);border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:"Space Grotesk",sans-serif;font-weight:700;font-size:13px;color:#fff;letter-spacing:-0.5px;flex-shrink:0;}',
      '#tf-logo-btn .tf-word{font-family:"Space Grotesk",sans-serif;font-size:15px;font-weight:600;letter-spacing:-0.3px;color:#e8eaf0;}',
      '#tf-logo-btn .tf-word span{color:#5b6cf9;}',
      '#tf-logo-btn .tf-chev{width:14px;height:14px;opacity:0.5;transition:transform 0.2s,opacity 0.2s;flex-shrink:0;}',
      '#tf-logo-btn.open .tf-chev{transform:rotate(180deg);opacity:1;}',

      '#tf-dd{position:fixed;top:calc(var(--tf-h) + 6px);right:16px;min-width:210px;background:#181c26;border:1px solid rgba(255,255,255,0.07);border-radius:12px;box-shadow:0 16px 48px rgba(0,0,0,0.55),0 0 0 1px rgba(91,108,249,0.1);z-index:9003;overflow:hidden;opacity:0;transform:translateY(-8px) scale(0.97);pointer-events:none;transition:opacity 0.18s ease,transform 0.18s ease;}',
      '#tf-dd.open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto;}',
      '#tf-dd .dd-head{padding:14px 16px 10px;border-bottom:1px solid rgba(255,255,255,0.07);}',
      '#tf-dd .dd-name{font-family:"Space Grotesk",sans-serif;font-size:13px;font-weight:600;color:#e8eaf0;margin-bottom:2px;}',
      '#tf-dd .dd-email{font-size:11px;color:#7a7f96;}',
      '#tf-dd a.dd-item,#tf-dd button.dd-item{display:flex;align-items:center;gap:10px;padding:11px 16px;font-size:13px;color:#e8eaf0;cursor:pointer;transition:background 0.15s;text-decoration:none;border:none;background:none;width:100%;text-align:left;font-family:Inter,sans-serif;}',
      '#tf-dd a.dd-item:hover,#tf-dd button.dd-item:hover{background:rgba(255,255,255,0.05);}',
      '#tf-dd a.dd-item.danger,#tf-dd button.dd-item.danger{color:#f87171;}',
      '#tf-dd a.dd-item.danger:hover,#tf-dd button.dd-item.danger:hover{background:rgba(248,113,113,0.08);}',
      '#tf-dd .dd-item svg{width:15px;height:15px;opacity:0.7;flex-shrink:0;}',
      '#tf-dd .dd-sep{height:1px;background:rgba(255,255,255,0.07);margin:4px 0;}',

      '[id*="react-app"],[id*="my-react"],[class*="react-root"]{min-height:calc(100vh - var(--tf-h));width:100%;background:#0a0c10;}',

      '::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-track{background:#10131a;}::-webkit-scrollbar-thumb{background:rgba(91,108,249,0.4);border-radius:999px;}::-webkit-scrollbar-thumb:hover{background:#5b6cf9;}',

      'body.tf-is-admin #ControlMenu,body.tf-is-admin .control-menu-container,body.tf-is-admin .cadmin{display:block!important;visibility:visible!important;opacity:1!important;}',
      'body.tf-is-admin::before{top:56px!important;}',
      'body.tf-is-admin #tf-logo-btn{top:56px!important;}',
      'body.tf-is-admin #tf-dd{top:calc(56px + var(--tf-h) + 6px)!important;}',
      'body.tf-is-admin #main-content,body.tf-is-admin #content{padding-top:calc(56px + var(--tf-h))!important;}',

      'body.tf-is-admin.has-edit-mode-menu .page-editor__toolbar,'  +
      'body.tf-is-admin.has-edit-mode-menu .btn-publish,'           +
      'body.tf-is-admin.has-edit-mode-menu .publish-button,'        +
      'body.tf-is-admin.has-edit-mode-menu .controls-visible .page-editor__toolbar{display:block!important;visibility:visible!important;opacity:1!important;}',
      'body.tf-is-admin.has-edit-mode-menu #ControlMenu,'           +
      'body.tf-is-admin.controls-visible #ControlMenu{display:block!important;visibility:visible!important;}',
      'body.tf-is-admin.has-edit-mode-menu::before{top:112px!important;}',
      'body.tf-is-admin.has-edit-mode-menu #tf-logo-btn{top:112px!important;}',
      'body.tf-is-admin.has-edit-mode-menu #tf-dd{top:calc(112px + var(--tf-h) + 6px)!important;}',
      'body.tf-is-admin.has-edit-mode-menu #main-content,'          +
      'body.tf-is-admin.has-edit-mode-menu #content{padding-top:calc(112px + var(--tf-h))!important;}',

      'body.tf-login-page::before{height:0!important;border:none!important;background:transparent!important;}',
      'body.tf-login-page #tf-logo-btn{display:none!important;visibility:hidden!important;}',
      'body.tf-login-page #tf-dd{display:none!important;visibility:hidden!important;}',
      'body.tf-login-page #main-content,body.tf-login-page #content{padding-top:0!important;margin-top:0!important;}',
      'body.tf-login-page #wrapper,body.tf-login-page .portlet-layout,body.tf-login-page .portlet-column-content{padding-top:0!important;margin-top:0!important;}',
      'body.tf-login-page .login-container{min-height:100vh!important;display:flex!important;align-items:center!important;justify-content:center!important;padding-top:0!important;}',

      '@keyframes tf-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}',
      '#main-content{animation:tf-in 0.3s ease forwards;}',
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ── SVG icons ── */
  var ICO_HOME      = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>';
  var ICO_OUT       = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>';
  var ICO_CHEV      = '<svg class="tf-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>';
  var ICO_EMPLOYEES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="4"/><path d="M17 11a4 4 0 100-8"/><path d="M3 21v-2a6 6 0 0112 0v2"/><path d="M17 13a6 6 0 016 6v2"/></svg>';

  /* ── Get user from Liferay ThemeDisplay ── */
  function getUser() {
    try {
      if (window.Liferay && Liferay.ThemeDisplay) {
        return {
          name:  Liferay.ThemeDisplay.getUserName()         || 'User',
          email: Liferay.ThemeDisplay.getUserEmailAddress() || '',
        };
      }
    } catch (e) {}
    return { name: 'User', email: '' };
  }

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ── Remove runtime gaps ── */
  function removeGap() {
    var login    = isLoginPage();
    var admin    = isAdmin();
    var editMode = isEditMode();

    if (login) {
      document.body.classList.add('tf-login-page');
    } else {
      document.body.classList.remove('tf-login-page');
    }

    var offset = login ? '0' : (admin ? (editMode ? 'calc(168px)' : 'calc(112px)') : '56px');

    var sels = [
      '#wrapper','#main-content','#content','.content-wrapper',
      '.portlet-layout','.portlet-layout-row',
      '.portlet-column','.portlet-column-content',
      '.portlet-boundary','.portlet-content','.portlet-body',
      '[class*="col-md-"]','[class*="col-sm-"]','[class*="col-xs-"]',
      '.container-fluid','.container',
    ];
    sels.forEach(function(s) {
      document.querySelectorAll(s).forEach(function(el) {
        if (el.id === 'main-content' || el.id === 'content') return;
        el.style.setProperty('margin-top',    '0', 'important');
        el.style.setProperty('padding-top',   '0', 'important');
        el.style.setProperty('margin-bottom', '0', 'important');
      });
    });

    ['main-content','content'].forEach(function(id) {
      var parent = document.getElementById(id);
      if (!parent) return;
      parent.style.setProperty('padding-top', offset, 'important');
      parent.style.setProperty('margin-top',  '0',    'important');
      Array.from(parent.children).forEach(function(child) {
        if (child.id === 'tf-logo-btn' || child.id === 'tf-dd' || child.id === 'tf-styles') return;
        child.style.setProperty('margin-top',  '0', 'important');
        child.style.setProperty('padding-top', '0', 'important');
      });
    });

    var wrapper = document.getElementById('wrapper');
    if (wrapper) {
      wrapper.style.setProperty('padding-top', '0', 'important');
      wrapper.style.setProperty('margin-top',  '0', 'important');
    }
  }

  /* ── Apply login page mode ── */
  function applyLoginMode() {
    if (!isLoginPage()) return;
    document.body.classList.add('tf-login-page');

    var btn = document.getElementById('tf-logo-btn');
    if (btn) btn.style.setProperty('display','none','important');
    var dd = document.getElementById('tf-dd');
    if (dd) dd.style.setProperty('display','none','important');

    ['#main-content','#content','#wrapper','.portlet-layout',
     '.portlet-layout-row','.portlet-column-content','.portlet-boundary',
     '.portlet-content','.portlet-body'].forEach(function(s){
      document.querySelectorAll(s).forEach(function(el){
        el.style.setProperty('padding-top','0','important');
        el.style.setProperty('margin-top','0','important');
      });
    });

    document.querySelectorAll('.login-container').forEach(function(el){
      el.style.setProperty('min-height','100vh','important');
      el.style.setProperty('display','flex','important');
      el.style.setProperty('align-items','center','important');
      el.style.setProperty('justify-content','center','important');
      el.style.setProperty('padding-top','0','important');
    });
  }

  /* ── Apply admin class to body + restore hidden admin UI ── */
  function applyAdminMode() {
    if (!isAdmin()) return;
    document.body.classList.add('tf-is-admin');

    ['#ControlMenu','.control-menu-container','.cadmin'].forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        el.style.removeProperty('display');
        el.style.setProperty('display','block','important');
        el.style.setProperty('visibility','visible','important');
      });
    });

    var publishSels = [
      '.btn-publish','.publish-button','button[id*="publish"]',
      'button[data-action="publish"]','.page-editor__publish-button',
      '.control-menu-nav-item:last-child','[data-qa-id="pageEditorPublishButton"]',
    ];
    publishSels.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        el.style.removeProperty('display');
        el.style.setProperty('visibility','visible','important');
        el.style.setProperty('opacity','1','important');
        el.style.setProperty('pointer-events','auto','important');
      });
    });
  }

  /* ── Hide chrome ── */
  function hideChrome() {
    ['.site-header','header.navbar','.navbar-default','#banner',
     '.portlet-topper','nav.breadcrumb-container','.breadcrumb-bar',
     '#navigation','.header-search-bar','#footer','footer'
    ].forEach(function(s){
      document.querySelectorAll(s).forEach(function(el){
        el.style.setProperty('display','none','important');
      });
    });

    if (!isAdmin()) {
      ['#ControlMenu','.control-menu-container'].forEach(function(s){
        document.querySelectorAll(s).forEach(function(el){
          el.style.setProperty('display','none','important');
        });
      });
    }
  }

  /* ── Inject logo + dropdown ── */
  function injectUI() {
    if (document.getElementById('tf-logo-btn')) return;

    var user     = getUser();
    var customer = isCustomerRole();  /* ← ThemeDisplay role check */

    var btn = document.createElement('button');
    btn.id = 'tf-logo-btn';
    btn.setAttribute('aria-label','TicketFlow menu');
    btn.innerHTML =
      '<div class="tf-icon">T#</div>' +
      '<div class="tf-word">Ticket<span>Flow</span></div>' +
      ICO_CHEV;

    var dd = document.createElement('div');
    dd.id = 'tf-dd';

    var ddHead =
      '<div class="dd-head">' +
        '<div class="dd-name">' + esc(user.name) + '</div>' +
        (user.email ? '<div class="dd-email">' + esc(user.email) + '</div>' : '') +
      '</div>';

    if (customer) {
      /* ── Customer role: Sign out only ── */
      dd.innerHTML =
        ddHead +
        '<a href="' + LOGOUT_URL + '" class="dd-item danger">' + ICO_OUT + 'Sign out</a>';
    } else {
      /* ── Admin / Employee: full menu ── */
      dd.innerHTML =
        ddHead +
        '<a href="' + HOME_URL + '" class="dd-item">' + ICO_HOME + 'Dashboard</a>' +
        '<div class="dd-sep"></div>' +
        '<a href="' + EMPLOYEE_DASHBOARD_URL + '" class="dd-item">' + ICO_EMPLOYEES + 'Employee Dashboard</a>' +
        '<div class="dd-sep"></div>' +
        '<a href="' + LOGOUT_URL + '" class="dd-item danger">' + ICO_OUT + 'Sign out</a>';
    }

    function close() { btn.classList.remove('open'); dd.classList.remove('open'); }

    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var o = dd.classList.contains('open');
      if (o) close(); else { btn.classList.add('open'); dd.classList.add('open'); }
    });
    document.addEventListener('click', function(e){
      if (!btn.contains(e.target) && !dd.contains(e.target)) close();
    });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') close(); });

    document.body.appendChild(btn);
    document.body.appendChild(dd);
  }

  /* ── Stretch React CX ── */
  function stretchReact() {
    document.querySelectorAll('[id*="react"],[id*="my-react"],[class*="react-root"],[class*="react-app"]')
      .forEach(function(el){
        el.style.minHeight = 'calc(100vh - 56px)';
        el.style.width = '100%';
      });
  }

  /* ── Bootstrap ── */
  function init() {
    injectStyles();
    applyAdminMode();
    applyLoginMode();
    hideChrome();
    removeGap();
    injectUI();
    stretchReact();

    setTimeout(function(){ applyLoginMode(); applyAdminMode(); removeGap(); stretchReact(); }, 200);
    setTimeout(function(){ applyLoginMode(); applyAdminMode(); removeGap(); stretchReact(); }, 600);
    setTimeout(function(){ applyLoginMode(); applyAdminMode(); removeGap(); stretchReact(); }, 1500);

    new MutationObserver(function(muts){
      var added = muts.some(function(m){ return m.addedNodes.length > 0; });
      if (added) {
        applyLoginMode();
        applyAdminMode();
        hideChrome();
        removeGap();
        stretchReact();
      }
    }).observe(document.body, { childList:true, subtree:true });
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);

})();
