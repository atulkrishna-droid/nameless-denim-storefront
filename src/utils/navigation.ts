/** Only close the drawer when navigation changed while it was already open. */
export function shouldCloseDrawerForRouteChange(isOpen: boolean, previousPath: string, currentPath: string): boolean {
  return isOpen && previousPath !== currentPath;
}
