import {
  DeleteOutlined,
  FilterOutlined,
  HolderOutlined,
  LockOutlined,
  PlusOutlined,
  SettingOutlined,
  SortAscendingOutlined,
} from "@ant-design/icons";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Drawer, Flex, Space, Typography, Popover } from "antd";
import { useState } from "react";
import { useTranslation } from "@refinedev/core";

type Column = {
  id: string;
  title: string;
  visible: boolean;
};

const SortableItem = ({ column }: { column: Column }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: isDragging ? "#fafafa" : undefined,
    padding: "8px",
    margin: "4px 0",
    borderRadius: "4px",
    border: "1px solid #f0f0f0",
    cursor: "grab",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Flex align="center" justify="space-between">
        <Flex gap={8} align="center">
          <HolderOutlined {...listeners} style={{ color: "#999" }} />
          <Typography.Text>{column.title}</Typography.Text>
        </Flex>

        <Flex>
          <Button size="small" type="text" icon={<LockOutlined />} />
          <Button size="small" type="text" icon={<DeleteOutlined />} />
        </Flex>
      </Flex>
    </div>
  );
};

export const ViewConfig = () => {
  const { translate } = useTranslation();
  const [openColumnsDrawer, setOpenColumnsDrawer] = useState(false);
  const [columns, setColumns] = useState<Column[]>([
    { id: "dynamic-status", title: "Dynamic Status", visible: true },
    { id: "reviews", title: "Reviews", visible: true },
    { id: "treatment-policies", title: "Treatment Policies", visible: true },
    {
      id: "risk-analysis-classification",
      title: "Risk Analysis Classification",
      visible: true,
    },
    {
      id: "treatment-risk-exceptions",
      title: "Treatment Risk Exceptions",
      visible: true,
    },
    { id: "name", title: "Name", visible: true },
    {
      id: "risk-treatment-score",
      title: "Risk Treatment Score",
      visible: true,
    },
    { id: "related-assets", title: "Related Assets", visible: true },
    { id: "risk-treatment", title: "Risk Treatment", visible: true },
    { id: "next-review-date", title: "Next Review Date", visible: true },
    {
      id: "treatment-internal-controls",
      title: "Treatment Internal Controls",
      visible: true,
    },
    { id: "risk-analysis-score", title: "Risk Analysis Score", visible: true },
    { id: "treatment-projects", title: "Treatment Projects", visible: true },
    {
      id: "risk-treatment-classification",
      title: "Risk Treatment Classification",
      visible: true,
    },
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setColumns((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  return (
    <>
      <Space style={{ marginLeft: "auto" }}>
        <Button icon={<FilterOutlined />}>{translate("toolbar.filter")}</Button>
        <Button icon={<SortAscendingOutlined />}>{translate("toolbar.sort")}</Button>
        <Popover
          title={translate("toolbar.columns_config")}
          content={
            <div>
              <p>{translate("toolbar.drag_drop_help")}</p>
              <Button type="link">{translate("toolbar.add_column")}</Button>
            </div>
          }
          trigger="click"
        >
          <Button icon={<SettingOutlined />}>{translate("toolbar.columns")}</Button>
        </Popover>
      </Space>

      <Drawer
        title={translate("toolbar.columns_config")}
        onClose={() => setOpenColumnsDrawer(false)}
        open={openColumnsDrawer}
        extra={
          <Button type="primary" onClick={() => setOpenColumnsDrawer(false)}>
            {translate("toolbar.save")}
          </Button>
        }
      >
        <Button icon={<PlusOutlined />} size="large">
          {translate("toolbar.add_column")}
        </Button>

        <Typography.Paragraph style={{ marginTop: 16 }}>
          {translate("toolbar.drag_drop_help")}
        </Typography.Paragraph>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={columns}
            strategy={verticalListSortingStrategy}
          >
            {columns.map((column) => (
              <SortableItem key={column.id} column={column} />
            ))}
          </SortableContext>
        </DndContext>
      </Drawer>
    </>
  );
};
