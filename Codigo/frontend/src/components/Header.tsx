import React, { useState } from 'react';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonPopover,
} from '@ionic/react';

import {
  chevronDownOutline,
  arrowBackOutline,
  moonOutline,
  sunnyOutline,
  personOutline,
  logOutOutline,
  menuOutline,
} from 'ionicons/icons';

import { useHistory } from 'react-router-dom';
import { useThemeStore } from '../theme/useThemeStore';
import { api } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import { navItems } from '../config/navigation';
import type { NavItem } from '../config/navigation';

const blurActiveElement = () => {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
};

interface HeaderProps {
  title?: string;
  showBack?: boolean;
}

const Header: React.FC<HeaderProps> = ({ showBack = false, title }) => {
  const history = useHistory();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const auth = useAuthStore((state) => state.accessToken !== null);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const clearSession = useAuthStore((state) => state.clearSession);

  const navbarLogoSrc =
    theme === 'dark' ? '/logos/logo-title-dark.png' : '/logos/logo-title-light.png';

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverEvent, setPopoverEvent] = useState<Event | undefined>(undefined);
  const [activeItem, setActiveItem] = useState<NavItem | null>(null);
  const [profilePopoverOpen, setProfilePopoverOpen] = useState(false);
  const [profilePopoverEvent, setProfilePopoverEvent] = useState<Event | undefined>(undefined);
  const [isLarge, setIsLarge] = useState<boolean>(
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 769px)').matches : false,
  );

  const visibleNavItems = (navItems as NavItem[])
    .map((item) => ({
      ...item,
      children: item.children?.filter(
        (child) => !child.requiredPermission || hasPermission(child.requiredPermission),
      ),
    }))
    .filter((item) => {
      const hasDirectAccess = !item.requiredPermission || hasPermission(item.requiredPermission);

      const hasChildren = (item.children?.length ?? 0) > 0;

      return hasDirectAccess || hasChildren;
    });

  const handleNavigate = (path: string) => {
    blurActiveElement();
    history.push(path);
    setPopoverOpen(false);
    setProfilePopoverOpen(false);
  };

  const responsiveVisibility = (visible: boolean) => ({
    display: visible ? undefined : 'none',
  });

  const openSideMenu = () => {
    blurActiveElement();
    const menu = (document.querySelector('ion-menu[menu-id="main-menu"]') ??
      document.querySelector('ion-menu')) as
      | (HTMLElement & {
          open?: () => Promise<boolean>;
          setOpen?: (shouldOpen: boolean) => Promise<boolean>;
        })
      | null;

    if (menu?.open) {
      void menu.open();
      return;
    }

    void menu?.setOpen?.(true);
  };

  const openPopover = (e: React.MouseEvent<HTMLIonButtonElement>, item: NavItem) => {
    setPopoverEvent(e.nativeEvent);
    setActiveItem(item);
    setPopoverOpen(true);
  };

  const openProfilePopover = (e: React.MouseEvent<HTMLIonButtonElement>) => {
    setProfilePopoverEvent(e.nativeEvent);
    setProfilePopoverOpen(true);
  };

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const mq = window.matchMedia('(min-width: 769px)');
      const onChange = (ev: MediaQueryListEvent) => setIsLarge(ev.matches);
      type LegacyMQL = {
        addListener: (h: (e: MediaQueryListEvent) => void) => void;
        removeListener: (h: (e: MediaQueryListEvent) => void) => void;
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else (mq as LegacyMQL).addListener(onChange);
      return () => {
        if (mq.removeEventListener) mq.removeEventListener('change', onChange);
        else (mq as LegacyMQL).removeListener(onChange);
      };
    }
    return undefined;
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    blurActiveElement();
    clearSession();
    setPopoverOpen(false);
    setProfilePopoverOpen(false);
    history.replace('/login');
  };

  return (
    <>
      <IonHeader id="app-header" className="ion-no-border">
        <IonToolbar
          color="primary"
          style={{ borderBottom: '1px solid var(--color-divider)' }}
          data-a11y-warning="color-contrast"
        >
          <IonButtons slot="start">
            {showBack && (
              <IonButton
                onClick={() => {
                  blurActiveElement();
                  history.goBack();
                }}
              >
                <IonIcon icon={arrowBackOutline} />
              </IonButton>
            )}
            <IonButton
              fill="clear"
              onClick={openSideMenu}
              style={responsiveVisibility(!isLarge)}
              aria-label="Abrir menu"
              title="Menu"
            >
              <IonIcon icon={menuOutline} slot="icon-only" />
            </IonButton>
          </IonButtons>

          <IonTitle
            style={{ cursor: 'pointer', fontWeight: 700 }}
            onClick={() => handleNavigate('/home')}
          >
            {title ? (
              title
            ) : (
              <img
                src={navbarLogoSrc}
                alt="logo-navbar"
                style={{ maxHeight: '44px', objectFit: 'contain', verticalAlign: 'middle' }}
              />
            )}
          </IonTitle>

          {/* Desktop */}
          <IonButtons slot="end" style={responsiveVisibility(isLarge)}>
            {visibleNavItems.map((item) =>
              item.children ? (
                <IonButton
                  key={item.label}
                  fill="clear"
                  onClick={(e) => openPopover(e, item)}
                  style={{ textTransform: 'none', fontWeight: 600 }}
                >
                  {item.label}
                  <IonIcon icon={chevronDownOutline} slot="end" />
                </IonButton>
              ) : (
                <IonButton
                  key={item.path}
                  fill="clear"
                  onClick={() => handleNavigate(item.path!)}
                  style={{ textTransform: 'none', fontWeight: 600 }}
                >
                  {item.label}
                </IonButton>
              ),
            )}

            <IonButton
              fill="clear"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            >
              <IonIcon icon={theme === 'dark' ? sunnyOutline : moonOutline} slot="icon-only" />
            </IonButton>

            {auth ? (
              <>
                <IonButton
                  fill="clear"
                  onClick={() => handleNavigate('/perfil')}
                  aria-label="Perfil"
                  title="Perfil"
                >
                  <IonIcon icon={personOutline} slot="icon-only" />
                </IonButton>
                <IonButton
                  fill="clear"
                  onClick={handleLogout}
                  style={{ textTransform: 'none', fontWeight: 600 }}
                >
                  Sair
                </IonButton>
              </>
            ) : (
              <IonButton
                fill="clear"
                onClick={() => handleNavigate('/login')}
                style={{ textTransform: 'none', fontWeight: 600 }}
              >
                Login
              </IonButton>
            )}
          </IonButtons>

          {/* Mobile */}
          <IonButtons slot="end" style={responsiveVisibility(!isLarge)}>
            <IonButton
              fill="clear"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            >
              <IonIcon icon={theme === 'dark' ? sunnyOutline : moonOutline} slot="icon-only" />
            </IonButton>

            {auth ? (
              <>
                <IonButton
                  fill="clear"
                  onClick={openProfilePopover}
                  aria-label="Opções de perfil"
                  title="Perfil"
                >
                  <IonIcon icon={personOutline} slot="icon-only" />
                </IonButton>
              </>
            ) : (
              <IonButton
                fill="clear"
                onClick={() => handleNavigate('/login')}
                style={{ textTransform: 'none', fontWeight: 600 }}
              >
                Login
              </IonButton>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonPopover
        isOpen={popoverOpen}
        event={popoverEvent}
        onDidDismiss={() => setPopoverOpen(false)}
        style={{ '--border-radius': '12px' }}
      >
        <IonContent color="surface">
          <IonList lines="none" style={{ background: 'transparent' }}>
            {activeItem?.children?.map((child) => (
              <IonItem
                key={child.path}
                button
                onClick={() => handleNavigate(child.path)}
                color="surface"
                className="ion-activatable ripple-parent"
              >
                <IonLabel>{child.label}</IonLabel>
              </IonItem>
            ))}
          </IonList>
        </IonContent>
      </IonPopover>

      <IonPopover
        isOpen={profilePopoverOpen}
        event={profilePopoverEvent}
        onDidDismiss={() => setProfilePopoverOpen(false)}
        style={{ '--border-radius': '12px' }}
      >
        <IonContent color="surface">
          <IonList lines="none" style={{ background: 'transparent' }}>
            <IonItem button onClick={() => handleNavigate('/perfil')} color="surface">
              <IonIcon icon={personOutline} slot="start" color="primary" />
              <IonLabel>Ver perfil</IonLabel>
            </IonItem>
            <IonItem button onClick={handleLogout} color="surface">
              <IonIcon icon={logOutOutline} slot="start" color="danger" />
              <IonLabel>Sair</IonLabel>
            </IonItem>
          </IonList>
        </IonContent>
      </IonPopover>
    </>
  );
};

export default Header;
