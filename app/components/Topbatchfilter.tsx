"use client";

import Dropdown from "./Dropdown";
import Multiselect from "./Multiselect";
import {
  TOP_FILTER_CONFIG,
  Column,
  PROJECT_TAB_CONFIG,
  USER_TAB_CONFIG,
  WORKFLOWFILTER_CONFIG,
  QTYPE_CONFIG,
} from "../common/constants";

interface TopfilterProps {
  onNameChange?: Function;
  onBaseProjectChange: Function;
  onProjectChange: Function;
  activeProjectFilter?: boolean;
  onProductionRoleChange?: Function;
  onWorkFlowChange?: Function;
  onQTypeChange?: Function;
  topprojectfilterconfig?: Column[];
  toprosterfilterconfig?: Column[];
  clearfilter: boolean;
}

const Topbatchfilter = ({
  onNameChange,
  onBaseProjectChange,
  onProjectChange,
  activeProjectFilter,
  onProductionRoleChange,
  onWorkFlowChange,
  onQTypeChange,
  topprojectfilterconfig,
  clearfilter,
  toprosterfilterconfig,
}: TopfilterProps) => {
  return (
    <div className="flex flex-1 flex-wrap items-center gap-3">
      <Dropdown
        column={
          (topprojectfilterconfig && topprojectfilterconfig[0]) ||
          (toprosterfilterconfig && toprosterfilterconfig[0]) ||
          PROJECT_TAB_CONFIG[0]
        }
        rowNumber={0}
        onBaseProjectChange={(value: string) => onBaseProjectChange(value)}
        clearfilter={clearfilter}
      />

      {!activeProjectFilter && (
        <>
          <Dropdown
            column={
              (toprosterfilterconfig && toprosterfilterconfig[1]) ||
              PROJECT_TAB_CONFIG[1]
            }
            rowNumber={0}
            onBaseProjectChange={(value: string) => onProjectChange(value)}
            clearfilter={clearfilter}
          />
          <Dropdown
            column={
              (toprosterfilterconfig && toprosterfilterconfig[2]) ||
              USER_TAB_CONFIG[9]
            }
            rowNumber={0}
            onProductionRoleChange={(value: string) =>
              onProductionRoleChange?.(value)
            }
            clearfilter={clearfilter}
          />
          <div className="min-w-[260px] flex-1 max-w-sm">
            <Multiselect
              column={
                (toprosterfilterconfig && toprosterfilterconfig[3]) ||
                TOP_FILTER_CONFIG
              }
              rowNumber={0}
              onNameChange={onNameChange}
              clearfilter={clearfilter}
            />
          </div>
        </>
      )}

      {activeProjectFilter && (
        <>
          <Dropdown
            column={
              (topprojectfilterconfig && topprojectfilterconfig[1]) ||
              WORKFLOWFILTER_CONFIG
            }
            rowNumber={0}
            onWorkFlowChange={(value: string) => onWorkFlowChange?.(value)}
            clearfilter={clearfilter}
          />
          <Dropdown
            column={
              (topprojectfilterconfig && topprojectfilterconfig[2]) ||
              QTYPE_CONFIG
            }
            rowNumber={0}
            onQTypeChange={(value: string) => onQTypeChange?.(value)}
            clearfilter={clearfilter}
          />
        </>
      )}
    </div>
  );
};

export default Topbatchfilter;
