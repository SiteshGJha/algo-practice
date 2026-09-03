export type SduiComponentType =
  | 'container'
  | 'header'
  | 'text'
  | 'input'
  | 'button'
  | 'stock_card'
  | 'stock_compare'
  | 'auth_form'
  | 'notification_banner';

export interface SduiAction {
  type: 'NAVIGATE' | 'SEND_EMAIL' | 'TRIGGER_PUSH_NOTIFICATION' | 'TRIGGER_IN_APP_NOTIFICATION' | 'SEARCH_STOCKS' | 'COMPARE_STOCKS';
  payload?: Record<string, any>;
}

export interface SduiNode {
  id: string;
  type: SduiComponentType;
  props?: Record<string, any>;
  style?: Record<string, any>;
  children?: SduiNode[];
  action?: SduiAction;
}

export interface SduiPageSchema {
  pageId: string;
  title: string;
  version: string;
  root: SduiNode;
}
