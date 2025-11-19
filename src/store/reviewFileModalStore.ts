import { create } from "zustand";

type State = {
  isShowing?: boolean;
  title?: string | React.ReactNode;
  content?: string | React.ReactNode;
  icon?: string;
  addText?: string;
  cancelText?: string;
  beforeAdd?: () => void;
  beforeClose?: () => void;
};

type Actions = {
  show: (props: State) => void;
  close: () => void;
  setContent: (content: string | React.ReactNode) => void;
};

const defaultValues: State = {
  isShowing: false,
  title: "Received Dialog",
  content: "Are you sure?",
  icon: "",
  addText: "Thêm",
  cancelText: "Hủy",
  beforeAdd: () => { },
  beforeClose: () => { },
};

export const useReviewFileModalStore = create<State & Actions>((set) => ({
  ...defaultValues,
  show: (props) => {
    set({
      ...defaultValues,
      ...props,
      isShowing: true,
    });
  },
  close: () => {
    set({
      ...defaultValues,
      isShowing: false,
    });
  },
  setContent: (content) => {
    set({
      content,
    });
  },
}));
