import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonToolbar,
} from '@ionic/react';
import {
  chevronDownOutline,
  chevronForwardOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../theme/useThemeStore';
import { navItems } from '../config/navigation';
import type { NavItem } from '../config/navigation';

const SideMenu: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const theme = useThemeStore((state) => state.theme);
  const isAuthenticated = useAuthStore((state) => !!state.accessToken);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);

  const logoSrc = theme === 'dark' ? '/logos/logo-title-dark.png' : '/logos/logo-title-light.png';

  const visibleNavItems = (navItems as NavItem[])
    .filter((item) => !item.requiredPermission || hasPermission(item.requiredPermission))
    .map((item) => ({
      ...item,
      children: item.children?.filter(
        (child) => !child.requiredPermission || hasPermission(child.requiredPermission)
      ),
    }));

  const closeMenu = () => {
    const menu = (document.querySelector('ion-menu[menu-id="main-menu"]') ??
      document.querySelector('ion-menu')) as
      | (HTMLElement & { close?: () => Promise<boolean> })
      | null;

    void menu?.close?.();
  };

  const blurActiveElement = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleNavigate = (path: string) => {
    blurActiveElement();
    history.push(path);
    closeMenu();
  };

  const isActive = (path?: string) => Boolean(path && location.pathname === path);
  const toggleSection = (label: string) => {
    setOpenAccordions((current) =>
      current.includes(label) ? current.filter((item) => item !== label) : [...current, label]
    );
  };

  if (!isAuthenticated) return null;

  return (
    <IonMenu
      contentId="main-content"
      menuId="main-menu"
      side="start"
      swipeGesture={false}
      type="overlay"
      style={{
        zIndex: 99999,
        '--background': 'var(--color-primary)',
      } as React.CSSProperties}
    >
      <IonHeader>
        <IonToolbar
          color="primary"
          className="ion-padding-horizontal"
          style={{
            display: 'flex',
            alignItems: 'center',
            minHeight: '64px',
            borderBottom: '1px solid rgba(255,255,255,0.18)',
          }}
        >
          <img src={logoSrc} alt="logo" style={{ maxWidth: '90%', maxHeight: '55px', objectFit: 'contain', margin: '12px auto', display: 'block' }} />
        </IonToolbar>
      </IonHeader>

      <IonContent
        style={{
          '--background': 'var(--color-primary)',
        } as React.CSSProperties}
      >
        <IonList style={{ background: 'var(--color-primary)', padding: '0' }}>
          {visibleNavItems.map((item) => {
            const hasChildren = Boolean(item.children?.length);
            const open = openAccordions.includes(item.label);
            const active = isActive(item.path) || Boolean(item.children?.some((child) => isActive(child.path)));

            if (!hasChildren) {
              return (
                <IonItem
                  key={item.path}
                  button
                  lines="none"
                  onClick={() => handleNavigate(item.path!)}
                  style={{
                    '--background': active ? 'rgba(255,255,255,0.22)' : 'var(--color-primary)',
                    '--color': '#ffffff',
                    '--border-color': 'rgba(255,255,255,0.18)',
                  } as React.CSSProperties}
                >
                  <IonIcon icon={item.icon} slot="start" style={{ color: '#ffffff' }} />
                  <IonLabel style={{ fontWeight: 700 }}>{item.label}</IonLabel>
                </IonItem>
              );
            }

            return (
              <React.Fragment key={item.label}>
                <IonItem
                  lines="none"
                  button
                  onClick={() => toggleSection(item.label)}
                  style={{
                    '--background': active ? 'rgba(255,255,255,0.22)' : 'var(--color-primary)',
                    '--color': '#ffffff',
                    '--border-color': 'rgba(255,255,255,0.18)',
                  } as React.CSSProperties}
                >
                  <IonIcon icon={item.icon} slot="start" style={{ color: '#ffffff' }} />
                  <IonLabel style={{ fontWeight: 700 }}>{item.label}</IonLabel>
                  <IonIcon icon={open ? chevronDownOutline : chevronForwardOutline} slot="end" style={{ color: '#ffffff' }} />
                </IonItem>

                {open && (
                  <IonList
                    style={{
                      background: 'rgba(255,255,255,0.10)',
                      padding: '4px 0',
                    }}
                  >
                    {item.children?.map((child) => {
                      const childActive = isActive(child.path);

                      return (
                        <IonItem
                          key={child.path}
                          button
                          lines="none"
                          onClick={() => handleNavigate(child.path)}
                          style={{
                            '--background': childActive ? 'rgba(255,255,255,0.22)' : 'transparent',
                            '--color': '#ffffff',
                            '--border-color': 'transparent',
                          } as React.CSSProperties}
                        >
                          <IonLabel style={{ paddingLeft: '32px', fontWeight: childActive ? 700 : 500 }}>
                            {child.label}
                          </IonLabel>
                        </IonItem>
                      );
                    })}
                  </IonList>
                )}
              </React.Fragment>
            );
          })}
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default SideMenu;