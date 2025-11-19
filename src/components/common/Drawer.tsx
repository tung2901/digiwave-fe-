import classNames from "classnames";
import React, { PropsWithChildren, ReactNode } from "react";

type Props = {
  id?: string;
  drawerContent?: ReactNode;
  toggleDrawer?: () => void;
  drawerOpen?: boolean;
  isPersist?: boolean;
  customClassName?: string
};

export const Drawer = ({
  id,
  children,
  drawerContent,
  drawerOpen,
  toggleDrawer,
  isPersist = false,
  customClassName
}: PropsWithChildren<Props>) => {
  return (
    <div className="drawer drawer-end h-full">
      <input
        id={id}
        type="checkbox"
        className="drawer-toggle"
        checked={drawerOpen}
        onChange={toggleDrawer}
      />
      <div className="drawer-content relative h-full overflow-y-auto">
        {/* Page content here */}
        {children}
      </div>
      <div className="drawer-side z-50">
        {!isPersist ? (
          <label
            htmlFor={id}
            aria-label="close sidebar"
            className="drawer-overlay"
          ></label>
        ) : (
          <div className="drawer-overlay !cursor-default"></div>
        )}
        <div className={classNames("menu !px-0 !py-0 min-w-[424px] h-screen bg-gray-5 h-min-full text-base-content flex flex-col overflow-y-auto", customClassName)}>
          {/* Sidebar content here */}
          {drawerContent}
        </div>
      </div>
    </div>
  );
};
