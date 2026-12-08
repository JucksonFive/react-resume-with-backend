import {useLayoutEffect, useState} from 'react';
import {createPortal} from 'react-dom';

type Props = {
  wrapperId: string;
  children: React.ReactNode;
};

function createWrapperAndAppendToBody(wrapperId: string) {
  const wrapperElement = document.createElement('div');
  wrapperElement.setAttribute('id', wrapperId);
  document.body.appendChild(wrapperElement);
  return wrapperElement;
}

const ReactPortal: React.FC<Props> = ({wrapperId, children}) => {
  const [wrapperElement, setWrapperElement] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    let element = document.getElementById(wrapperId);
    let systemCreated = false;

    if (!element) {
      systemCreated = true;
      element = createWrapperAndAppendToBody(wrapperId);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target can only be looked up or created after mount (no `document` during SSR)
    setWrapperElement(element);

    return () => {
      if (systemCreated && element?.parentNode) {
        element.parentNode.removeChild(element);
      }
    };
  }, [wrapperId]);

  if (wrapperElement === null) return null;

  return createPortal(children, wrapperElement);
};
export default ReactPortal;
