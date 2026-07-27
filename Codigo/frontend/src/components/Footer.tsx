import React from 'react';
import { IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/react';
import { TbVaccine } from 'react-icons/tb';
import { calendarOutline, clipboardOutline, medkitOutline, pawOutline } from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';

const tabs = [
  { label: 'Meds', icon: medkitOutline, path: '/medicamentos', isComponent: false },
  { label: 'Animais', icon: pawOutline, path: '/animais', isComponent: false },
  { label: 'Proced.', icon: calendarOutline, path: '/procedimentos', isComponent: false },
  { label: 'Vacinas', icon: TbVaccine, path: '/vacinas', isComponent: true },
  { label: 'Consultas', icon: clipboardOutline, path: '/consultas', isComponent: false },
];

const Footer: React.FC = () => {
  const location = useLocation();
  const history = useHistory();
  const [isMobile, setIsMobile] = React.useState<boolean>(
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (ev: MediaQueryListEvent) => setIsMobile(ev.matches);
    type LegacyMQL = {
      addListener: (handler: (event: MediaQueryListEvent) => void) => void;
      removeListener: (handler: (event: MediaQueryListEvent) => void) => void;
    };

    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else (mq as LegacyMQL).addListener(onChange);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else (mq as LegacyMQL).removeListener(onChange);
    };
  }, []);

  if (!isMobile) return null;

  const blurActiveElement = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleNavigate = (path: string) => {
    blurActiveElement();
    history.push(path);
  };

  return (
    <div
      style={{
        borderTop: '1px solid rgba(255,255,255,0.18)',
        background: 'var(--color-primary)',
        position: 'fixed',
        bottom: '0',
        left: '0',
        right: '0',
        zIndex: '100',
      }}
    >
      <IonTabBar
        style={{
          '--background': 'var(--color-primary)',
          height: '66px',
          paddingBottom: 'env(safe-area-inset-bottom)',
          background: 'var(--color-primary)',
        }}
        data-a11y-warning="color-contrast"
      >
        {tabs.map((tab) => {
          const active = location.pathname.startsWith(tab.path);

          return (
            <IonTabButton
              key={tab.path}
              tab={tab.path}
              onClick={() => {
                handleNavigate(tab.path);
              }}
              style={{
                '--background': 'var(--color-primary)',
                '--color': active ? '#ffffff' : 'rgba(255,255,255,0.72)',
                '--color-selected': '#ffffff',
                color: active ? '#ffffff' : 'rgba(255,255,255,0.72)',
                minWidth: 0,
                paddingInline: '2px',
                position: 'relative',
              }}
              data-a11y-warning="color-contrast"
            >
              {active && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '28px',
                    height: '3px',
                    background: '#ffffff',
                    borderRadius: '0 0 4px 4px',
                  }}
                  data-a11y-warning="color-contrast"
                />
              )}

              {tab.isComponent ? (
                <TbVaccine style={{ fontSize: '1.5rem' }} />
              ) : (
                <IonIcon icon={tab.icon as string} style={{ fontSize: '1.5rem' }} />
              )}

              <IonLabel
                style={{
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: '0.56rem',
                  fontWeight: active ? 700 : 500,
                  color: active ? '#ffffff' : 'rgba(255,255,255,0.72)',
                }}
                data-a11y-warning="color-contrast"
              >
                {tab.label}
              </IonLabel>
            </IonTabButton>
          );
        })}
      </IonTabBar>
    </div>
  );
};

export default Footer;
