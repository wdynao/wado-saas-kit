import type { Route } from "./+types/_index";
import { createDb, creatives, crMetrics, crTags, tags } from "~/infra/database";
import { eq, desc, sql } from "drizzle-orm";
import { generateSignedUrl } from "~/lib/signed-url";
import React from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Button,
  Chip,
  Pagination,
  Card,
  CardBody,
  ButtonGroup,
  Select,
  SelectItem,
} from "@heroui/react";
import type { SortDescriptor } from "@heroui/react";
import { Search, List, LayoutGrid, Filter, X } from "lucide-react";
import { useNavigate } from "react-router";

export const loader = async ({ context }: Route.LoaderArgs) => {
  const db = createDb(context.cloudflare.env.DB);

  const creativesWithMetrics = await db
    .select({
      crId: creatives.crId,
      crName: creatives.crName,
      mediaType: creatives.mediaType,
      dataSource: creatives.dataSource,
      imageUrl: creatives.imageUrl,
      deliveryStartDate: creatives.deliveryStartDate,
      deliveryEndDate: creatives.deliveryEndDate,
      medium: creatives.medium,
      imp: sql<number>`COALESCE(SUM(${crMetrics.imp}), 0)`,
      click: sql<number>`COALESCE(SUM(${crMetrics.click}), 0)`,
      cv: sql<number>`COALESCE(SUM(${crMetrics.cv}), 0)`,
      cost: sql<number>`COALESCE(SUM(${crMetrics.cost}), 0)`,
      ctr: sql<number>`CASE WHEN SUM(${crMetrics.imp}) > 0 THEN CAST(SUM(${crMetrics.click}) AS REAL) / SUM(${crMetrics.imp}) * 100 ELSE 0 END`,
      cvr: sql<number>`CASE WHEN SUM(${crMetrics.click}) > 0 THEN CAST(SUM(${crMetrics.cv}) AS REAL) / SUM(${crMetrics.click}) * 100 ELSE 0 END`,
      cpa: sql<number>`CASE WHEN SUM(${crMetrics.cv}) > 0 THEN CAST(SUM(${crMetrics.cost}) AS REAL) / SUM(${crMetrics.cv}) ELSE 0 END`,
      cpc: sql<number>`CASE WHEN SUM(${crMetrics.click}) > 0 THEN CAST(SUM(${crMetrics.cost}) AS REAL) / SUM(${crMetrics.click}) ELSE 0 END`,
      roas: sql<number>`COALESCE(AVG(${crMetrics.roas}), 0)`,
    })
    .from(creatives)
    .leftJoin(crMetrics, eq(creatives.crId, crMetrics.crId))
    .groupBy(creatives.crId)
    .orderBy(desc(sql`ctr`));

  const crTagsData = await db
    .select({
      crId: crTags.crId,
      axisName: tags.axisName,
      valueName: tags.valueName,
    })
    .from(crTags)
    .innerJoin(tags, eq(crTags.tagId, tags.tagId));

  const tagsByCrId = crTagsData.reduce<Record<string, Array<{ axis: string; value: string }>>>((acc, tag) => {
    if (!acc[tag.crId]) {
      acc[tag.crId] = [];
    }
    acc[tag.crId].push({ axis: tag.axisName, value: tag.valueName });
    return acc;
  }, {});

  // タグマスタ一覧を取得（フィルター用）
  const allTags = await db
    .select({
      axisName: tags.axisName,
      valueName: tags.valueName,
    })
    .from(tags)
    .orderBy(tags.axisName, tags.valueName);

  // 軸ごとにタグをグループ化
  const tagsByAxis = allTags.reduce<Record<string, string[]>>((acc, tag) => {
    if (!acc[tag.axisName]) {
      acc[tag.axisName] = [];
    }
    acc[tag.axisName].push(tag.valueName);
    return acc;
  }, {});

  // 媒体一覧を取得
  const mediaList = await db
    .selectDistinct({ medium: creatives.medium })
    .from(creatives)
    .where(sql`${creatives.medium} IS NOT NULL`);

  const authToken = context.cloudflare.env.AUTH_TOKEN;

  // 署名付きURLを生成（1時間有効）
  const creativesWithSignedUrls = await Promise.all(
    creativesWithMetrics.map(async (cr) => {
      let signedImageUrl: string | null = null;
      if (cr.imageUrl) {
        const pathMatch = cr.imageUrl.match(/path=([^&]+)/);
        if (pathMatch) {
          const path = decodeURIComponent(pathMatch[1]);
          signedImageUrl = await generateSignedUrl("/api/images", path, authToken, 3600);
        }
      }
      return {
        ...cr,
        signedImageUrl,
        tags: tagsByCrId[cr.crId] ?? [],
      };
    })
  );

  return {
    creatives: creativesWithSignedUrls,
    tagsByAxis,
    mediaList: mediaList.map((m) => m.medium).filter((m): m is string => m !== null),
  };
};

type Creative = {
  crId: string;
  crName: string;
  mediaType: string;
  dataSource: string;
  signedImageUrl: string | null;
  deliveryStartDate: string | null;
  deliveryEndDate: string | null;
  medium: string | null;
  imp: number;
  click: number;
  cv: number;
  cost: number;
  ctr: number;
  cvr: number;
  cpa: number;
  cpc: number;
  roas: number;
  tags: Array<{ axis: string; value: string }>;
};

type ViewMode = "list" | "grid";

const columns = [
  { name: "サムネイル", uid: "thumbnail" },
  { name: "CR名", uid: "crName", sortable: true },
  { name: "媒体", uid: "medium", sortable: true },
  { name: "imp", uid: "imp", sortable: true },
  { name: "click", uid: "click", sortable: true },
  { name: "CV", uid: "cv", sortable: true },
  { name: "CTR", uid: "ctr", sortable: true },
  { name: "CVR", uid: "cvr", sortable: true },
  { name: "CPA", uid: "cpa", sortable: true },
  { name: "CPC", uid: "cpc", sortable: true },
  { name: "ROAS", uid: "roas", sortable: true },
  { name: "タグ", uid: "tags" },
  { name: "配信期間", uid: "deliveryStartDate", sortable: true },
];

const tagColorMap: Record<string, "primary" | "secondary" | "success" | "warning" | "danger" | "default"> = {
  "大カテゴリ": "primary",
  "中カテゴリ": "primary",
  "背景（場所）": "success",
  "背景（テイスト）": "success",
  "背景（パターン）": "success",
  "背景（カラー）": "success",
  "背景（素材）": "success",
  "枠": "warning",
  "エフェクト": "warning",
  "画像内テキスト": "default",
  "フォント": "default",
  "フォントカラー": "secondary",
  "ロゴ": "danger",
  "CTA": "danger",
};

function getTagColor(axis: string): "primary" | "secondary" | "success" | "warning" | "danger" | "default" {
  return tagColorMap[axis] ?? "default";
}


export default function CreativeList({ loaderData }: Route.ComponentProps) {
  const { creatives, tagsByAxis, mediaList } = loaderData;
  const navigate = useNavigate();

  const [viewMode, setViewMode] = React.useState<ViewMode>("list");
  const [filterValue, setFilterValue] = React.useState("");
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
    column: "ctr",
    direction: "descending",
  });
  const [page, setPage] = React.useState(1);
  const [showFilters, setShowFilters] = React.useState(false);
  const [selectedTags, setSelectedTags] = React.useState<Record<string, string[]>>({});
  const [selectedMedia, setSelectedMedia] = React.useState<string[]>([]);

  const hasSearchFilter = Boolean(filterValue);
  const hasActiveFilters = React.useMemo(() => {
    return Object.values(selectedTags).some(tags => tags.length > 0) || selectedMedia.length > 0;
  }, [selectedTags, selectedMedia]);

  const updateTagFilter = (axis: string, values: string[]) => {
    setSelectedTags(prev => ({
      ...prev,
      [axis]: values,
    }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setSelectedTags({});
    setSelectedMedia([]);
    setFilterValue("");
    setPage(1);
  };

  const filteredItems = React.useMemo(() => {
    let filtered = [...creatives];

    // テキスト検索フィルター
    if (hasSearchFilter) {
      filtered = filtered.filter((cr) =>
        cr.crName.toLowerCase().includes(filterValue.toLowerCase())
      );
    }

    // 媒体フィルター
    if (selectedMedia.length > 0) {
      filtered = filtered.filter((cr) => cr.medium && selectedMedia.includes(cr.medium));
    }

    // タグフィルター
    for (const [axis, values] of Object.entries(selectedTags)) {
      if (values.length > 0) {
        filtered = filtered.filter((cr) =>
          cr.tags.some((tag) => tag.axis === axis && values.includes(tag.value))
        );
      }
    }

    return filtered;
  }, [creatives, filterValue, hasSearchFilter, selectedTags, selectedMedia]);

  const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

  const items = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredItems.slice(start, end);
  }, [page, filteredItems, rowsPerPage]);

  const sortedItems = React.useMemo(() => {
    return [...items].sort((a, b) => {
      const column = sortDescriptor.column as keyof Creative;
      const first = a[column];
      const second = b[column];
      let cmp = 0;
      if (typeof first === "number" && typeof second === "number") {
        cmp = first < second ? -1 : first > second ? 1 : 0;
      } else if (typeof first === "string" && typeof second === "string") {
        cmp = first.localeCompare(second);
      }
      return sortDescriptor.direction === "descending" ? -cmp : cmp;
    });
  }, [sortDescriptor, items]);

  const renderCell = React.useCallback((cr: Creative, columnKey: string) => {
    switch (columnKey) {
      case "thumbnail":
        return (
          <div className="w-16 h-16 bg-default-100 flex items-center justify-center overflow-hidden rounded">
            {cr.signedImageUrl ? (
              <img src={cr.signedImageUrl} alt={cr.crName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs text-default-400">No Image</span>
            )}
          </div>
        );
      case "crName":
        return (
          <div className="max-w-[200px]">
            <p className="font-medium truncate">{cr.crName}</p>
            <p className="text-xs text-default-400">{cr.dataSource}</p>
          </div>
        );
      case "medium":
        return <span className="text-sm whitespace-nowrap">{cr.medium ?? "-"}</span>;
      case "deliveryStartDate":
        return (
          <span className="text-sm whitespace-nowrap">
            {cr.deliveryStartDate ?? "-"} 〜 {cr.deliveryEndDate ?? "-"}
          </span>
        );
      case "imp":
        return <span className="tabular-nums">{cr.imp.toLocaleString()}</span>;
      case "click":
        return <span className="tabular-nums">{cr.click.toLocaleString()}</span>;
      case "cv":
        return <span className="tabular-nums">{cr.cv.toLocaleString()}</span>;
      case "ctr":
        return <span className="tabular-nums font-medium">{cr.ctr.toFixed(2)}%</span>;
      case "cvr":
        return <span className="tabular-nums font-medium">{cr.cvr.toFixed(2)}%</span>;
      case "cpa":
        return <span className="tabular-nums">{cr.cv > 0 ? `¥${Math.round(cr.cpa).toLocaleString()}` : "-"}</span>;
      case "cpc":
        return <span className="tabular-nums">{cr.click > 0 ? `¥${Math.round(cr.cpc).toLocaleString()}` : "-"}</span>;
      case "roas":
        return <span className="tabular-nums font-medium">{cr.roas > 0 ? `${cr.roas.toFixed(0)}%` : "-"}</span>;
      case "tags":
        return (
          <div className="flex flex-wrap gap-1 max-w-[250px]">
            {cr.tags.map((tag, i) => (
              <Chip key={i} size="sm" color={getTagColor(tag.axis)} variant="flat">
                {tag.value}
              </Chip>
            ))}
          </div>
        );
      default:
        return null;
    }
  }, []);

  const onSearchChange = React.useCallback((value?: string) => {
    if (value) {
      setFilterValue(value);
      setPage(1);
    } else {
      setFilterValue("");
    }
  }, []);

  const onClear = React.useCallback(() => {
    setFilterValue("");
    setPage(1);
  }, []);

  const onRowsPerPageChange = React.useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(e.target.value));
    setPage(1);
  }, []);

  const topContent = React.useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-between gap-3 items-center">
          <div className="flex gap-2 items-center flex-1">
            <Button
              variant={showFilters ? "solid" : "bordered"}
              startContent={<Filter size={16} />}
              onPress={() => setShowFilters(!showFilters)}
            >
              絞り込み
              {hasActiveFilters && (
                <Chip size="sm" color="primary" className="ml-1">
                  ON
                </Chip>
              )}
            </Button>
            <Input
              isClearable
              className="w-full sm:max-w-[44%]"
              placeholder="CR名で検索..."
              startContent={<Search size={16} />}
              value={filterValue}
              onClear={onClear}
              onValueChange={onSearchChange}
            />
          </div>
          <ButtonGroup>
              <Button
                isIconOnly
                variant={viewMode === "list" ? "solid" : "bordered"}
                onPress={() => setViewMode("list")}
              >
                <List size={16} />
              </Button>
              <Button
                isIconOnly
                variant={viewMode === "grid" ? "solid" : "bordered"}
                onPress={() => setViewMode("grid")}
              >
                <LayoutGrid size={16} />
              </Button>
            </ButtonGroup>
        </div>

        {showFilters && (
          <Card shadow="sm">
            <CardBody className="py-3 px-4 gap-4">
              {hasActiveFilters && (
                <div className="flex justify-end">
                  <Button size="sm" variant="light" color="danger" startContent={<X size={14} />} onPress={clearAllFilters}>
                    クリア
                  </Button>
                </div>
              )}

              <div className="space-y-3">
                {/* 選択中のフィルターをチップで表示 */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMedia.map((medium) => (
                      <Chip
                        key={`medium-${medium}`}
                        size="sm"
                        color="secondary"
                        variant="flat"
                        onClose={() => {
                          setSelectedMedia(selectedMedia.filter((m) => m !== medium));
                          setPage(1);
                        }}
                      >
                        媒体: {medium}
                      </Chip>
                    ))}
                    {Object.entries(selectedTags).flatMap(([axis, values]) =>
                      values.map((value) => (
                        <Chip
                          key={`${axis}-${value}`}
                          size="sm"
                          color={getTagColor(axis)}
                          variant="flat"
                          onClose={() => {
                            const updated = selectedTags[axis].filter((v) => v !== value);
                            updateTagFilter(axis, updated);
                          }}
                        >
                          {value}
                        </Chip>
                      ))
                    )}
                  </div>
                )}

                {/* 媒体フィルター */}
                <div className="flex gap-2 items-center">
                  <Select
                    label="媒体"
                    size="sm"
                    selectionMode="multiple"
                    selectedKeys={new Set(selectedMedia)}
                    onSelectionChange={(keys) => {
                      setSelectedMedia(Array.from(keys) as string[]);
                      setPage(1);
                    }}
                    className="max-w-[200px]"
                    classNames={{
                      trigger: "min-h-10",
                    }}
                  >
                    {mediaList.map((medium) => (
                      <SelectItem key={medium}>{medium}</SelectItem>
                    ))}
                  </Select>
                </div>

                {/* 軸ごとのドロップダウン */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
                  {Object.entries(tagsByAxis).map(([axis, values]) => (
                    <Select
                      key={axis}
                      label={axis}
                      size="sm"
                      selectionMode="multiple"
                      selectedKeys={new Set(selectedTags[axis] ?? [])}
                      onSelectionChange={(keys) => updateTagFilter(axis, Array.from(keys) as string[])}
                      classNames={{
                        trigger: "min-h-10",
                      }}
                    >
                      {values.map((value) => (
                        <SelectItem key={value}>{value}</SelectItem>
                      ))}
                    </Select>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        <div className="flex justify-between items-center">
          <span className="text-default-400 text-small">
            {filteredItems.length === creatives.length
              ? `全 ${creatives.length} 件`
              : `${filteredItems.length} 件ヒット / 全 ${creatives.length} 件`}
          </span>
          <label className="flex items-center text-default-400 text-small">
            表示件数:
            <select
              className="bg-transparent outline-none text-default-400 text-small ml-2"
              onChange={onRowsPerPageChange}
              value={rowsPerPage}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </label>
        </div>
      </div>
    );
  }, [filterValue, creatives.length, filteredItems.length, onSearchChange, onClear, onRowsPerPageChange, rowsPerPage, viewMode, showFilters, hasActiveFilters, selectedTags, tagsByAxis, clearAllFilters, updateTagFilter, selectedMedia, mediaList]);

  const bottomContent = React.useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <span className="text-small text-default-400">
          {filteredItems.length} 件中 {(page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, filteredItems.length)} 件表示
        </span>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={page}
          total={pages}
          onChange={setPage}
        />
      </div>
    );
  }, [page, pages, filteredItems.length, rowsPerPage]);

  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">クリエイティブ一覧</h1>
      </div>

      {viewMode === "list" ? (
        <Table
          isHeaderSticky
          aria-label="クリエイティブ一覧"
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          sortDescriptor={sortDescriptor}
          topContent={topContent}
          topContentPlacement="outside"
          onSortChange={setSortDescriptor}
        >
          <TableHeader columns={columns}>
            {(column) => (
              <TableColumn
                key={column.uid}
                align={["imp", "click", "cv", "ctr", "cvr", "cpa", "cpc", "roas"].includes(column.uid) ? "end" : "start"}
                allowsSorting={column.sortable}
              >
                {column.name}
              </TableColumn>
            )}
          </TableHeader>
          <TableBody emptyContent="クリエイティブがありません" items={sortedItems}>
            {(item) => (
              <TableRow
                key={item.crId}
                className="cursor-pointer hover:bg-default-100"
                onClick={() => navigate(`/creatives/${item.crId}`)}
              >
                {(columnKey) => <TableCell>{renderCell(item, columnKey as string)}</TableCell>}
              </TableRow>
            )}
          </TableBody>
        </Table>
      ) : (
        <>
          {topContent}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-4">
            {sortedItems.map((cr) => (
              <Card key={cr.crId} shadow="sm" isPressable onPress={() => navigate(`/creatives/${cr.crId}`)}>
                <CardBody className="p-0">
                  <div className="aspect-square bg-default-100 flex items-center justify-center overflow-hidden">
                    {cr.signedImageUrl ? (
                      <img src={cr.signedImageUrl} alt={cr.crName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs text-default-400">No Image</span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-medium text-sm truncate">{cr.crName}</p>
                    <div className="flex gap-2 mt-1 text-xs text-default-500">
                      <span>CTR: {cr.ctr.toFixed(2)}%</span>
                      <span>CVR: {cr.cvr.toFixed(2)}%</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {cr.tags.slice(0, 3).map((tag, i) => (
                        <Chip key={i} size="sm" color={getTagColor(tag.axis)} variant="flat">
                          {tag.value}
                        </Chip>
                      ))}
                      {cr.tags.length > 3 && (
                        <span className="text-xs text-default-400">+{cr.tags.length - 3}</span>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
          {bottomContent}
        </>
      )}
    </div>
  );
}
