import {act, renderHook} from '@testing-library/react';
import {createElement, type ReactElement} from 'react';
import {renderToString} from 'react-dom/server';
import {describe, expect, it} from 'vitest';

import useWindow from './useWindow';

const resizeTo = (width: number, height: number) => {
  window.innerWidth = width;
  window.innerHeight = height;
  window.dispatchEvent(new Event('resize'));
};

describe('useWindow', () => {
  it('reports the current window size after mount', () => {
    act(() => resizeTo(1024, 768));
    const {result} = renderHook(() => useWindow());

    expect(result.current).toEqual({width: 1024, height: 768});
  });

  it('updates on window resize', () => {
    const {result} = renderHook(() => useWindow());

    act(() => resizeTo(640, 480));
    expect(result.current).toEqual({width: 640, height: 480});

    act(() => resizeTo(1920, 1080));
    expect(result.current).toEqual({width: 1920, height: 1080});
  });

  it('reports 0 x 0 during server rendering', () => {
    act(() => resizeTo(1024, 768));
    const SizeProbe = (): ReactElement => {
      const {width, height} = useWindow();

      return createElement('output', null, `${width}x${height}`);
    };

    expect(renderToString(createElement(SizeProbe))).toContain('0x0');
  });
});
