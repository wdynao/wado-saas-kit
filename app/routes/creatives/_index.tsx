import type { Route } from "./+types/_index";
import { creatives, crMetrics, crTags, tags } from "@infra/database";
import { eq, desc, sql } from "drizzle-orm";
import { createSignedMediaUrl } from "~/lib/media-signed-url";
import { getTagColor } from "~/lib/tag-colors";
import React from "react";
import {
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
import { Search, List, LayoutGrid, Filter, X, ChevronUp, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";

export const loader = async ({ context }: Route.LoaderArgs) => {
  const { db } = context;

  const creativesWithMetrics = await db
    .select({
      crId: creatives.crId,
      crName: creatives.crName,
      mediaType: creatives.mediaType,
      dataSource: creatives.dataSource,
      campaign: creatives.campaign,
      adGroup: creatives.adGroup,
      deliveryTarget: creatives.deliveryTarget,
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

  const allTags = await db
    .select({
      axisName: tags.axisName,
      valueName: tags.valueName,
    })
    .from(tags)
    .orderBy(tags.axisName, tags.valueName);

  const tagsByAxis = allTags.reduce<Record<string, string[]>>((acc, tag) => {
    if (!acc[tag.axisName]) {
      acc[tag.axisName] = [];
    }
    acc[tag.axisName].push(tag.valueName);
    return acc;
  }, {});

  const mediaList = await db
    .selectDistinct({ medium: creatives.medium })
    .from(creatives)
    .where(sql`${creatives.medium} IS NOT NULL`);

  const authToken = context.cloudflare.env.AUTH_TOKEN;

  const creativesWithSignedUrls = await Promise.all(
    creativesWithMetrics.map(async (cr) => ({
      ...cr,
      signedImageUrl: await createSignedMediaUrl(cr.imageUrl, authToken),
      tags: tagsByCrId[cr.crId] ?? [],
    }))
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
  campaign: string | null;
  adGroup: string | null;
  deliveryTarget: string | null;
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

const tableColumns: ColumnDef<Creative>[] = [
  {
    id: "thumbnail",
    header: "サムネイル",
    size: 80,
    enableSorting: false,
    cell: ({ row }) => {
      const cr = row.original;
      return (
        <div className="w-16 h-16 bg-default-100 flex items-center justify-center overflow-hidden rounded">
          {cr.signedImageUrl ? (
            <img src={cr.signedImageUrl} alt={cr.crName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs text-default-400">No Image</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "crName",
    header: "CR名",
    size: 200,
    cell: ({ row }) => (
      <div className="max-w-[200px]">
        <p className="font-medium truncate">{row.original.crName}</p>
        <p className="text-xs text-default-400">{row.original.dataSource}</p>
      </div>
    ),
  },
  {
    accessorKey: "medium",
    header: "媒体",
    size: 100,
    cell: ({ getValue }) => <span className="text-sm whitespace-nowrap">{(getValue() as string) ?? "-"}</span>,
  },
  {
    accessorKey: "campaign",
    header: "キャンペーン",
    size: 200,
    cell: ({ getValue }) => <span className="text-sm truncate max-w-[200px]">{(getValue() as string) ?? "-"}</span>,
  },
  {
    accessorKey: "adGroup",
    header: "グループ",
    size: 150,
    cell: ({ getValue }) => <span className="text-sm truncate max-w-[150px]">{(getValue() as string) ?? "-"}</span>,
  },
  {
    accessorKey: "deliveryTarget",
    header: "配信先",
    size: 100,
    cell: ({ getValue }) => <span className="text-sm whitespace-nowrap">{(getValue() as string) ?? "-"}</span>,
  },
  {
    accessorKey: "imp",
    header: "imp",
    size: 100,
    cell: ({ getValue }) => <span className="tabular-nums">{(getValue() as number).toLocaleString()}</span>,
  },
  {
    accessorKey: "click",
    header: "click",
    size: 80,
    cell: ({ getValue }) => <span className="tabular-nums">{(getValue() as number).toLocaleString()}</span>,
  },
  {
    accessorKey: "cv",
    header: "CV",
    size: 60,
    cell: ({ getValue }) => <span className="tabular-nums">{(getValue() as number).toLocaleString()}</span>,
  },
  {
    accessorKey: "ctr",
    header: "CTR",
    size: 80,
    cell: ({ getValue }) => <span className="tabular-nums font-medium">{(getValue() as number).toFixed(2)}%</span>,
  },
  {
    accessorKey: "cvr",
    header: "CVR",
    size: 80,
    cell: ({ getValue }) => <span className="tabular-nums font-medium">{(getValue() as number).toFixed(2)}%</span>,
  },
  {
    accessorKey: "cpa",
    header: "CPA",
    size: 100,
    cell: ({ row }) => {
      const cr = row.original;
      return <span className="tabular-nums">{cr.cv > 0 ? `¥${Math.round(cr.cpa).toLocaleString()}` : "-"}</span>;
    },
  },
  {
    accessorKey: "cpc",
    header: "CPC",
    size: 100,
    cell: ({ row }) => {
      const cr = row.original;
      return <span className="tabular-nums">{cr.click > 0 ? `¥${Math.round(cr.cpc).toLocaleString()}` : "-"}</span>;
    },
  },
  {
    accessorKey: "roas",
    header: "ROAS",
    size: 80,
    cell: ({ getValue }) => {
      const v = getValue() as number;
      return <span className="tabular-nums font-medium">{v > 0 ? `${v.toFixed(0)}%` : "-"}</span>;
    },
  },
  {
    id: "tags",
    header: "タグ",
    size: 250,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1 max-w-[250px]">
        {row.original.tags.map((tag, i) => (
          <Chip key={i} size="sm" color={getTagColor(tag.axis)} variant="flat">
            {tag.value}
          </Chip>
        ))}
      </div>
    ),
  },
  {
    accessorKey: "deliveryStartDate",
    header: "配信期間",
    size: 200,
    cell: ({ row }) => {
      const cr = row.original;
      return (
        <span className="text-sm whitespace-nowrap">
          {cr.deliveryStartDate ?? "-"} 〜 {cr.deliveryEndDate ?? "-"}
        </span>
      );
    },
  },
];

export default function CreativeList({ loaderData }: Route.ComponentProps) {
  const { creatives, tagsByAxis, mediaList } = loaderData;
  const navigate = useNavigate();

  const [viewMode, setViewMode] = React.useState<ViewMode>("list");
  const [filterValue, setFilterValue] = React.useState("");
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "ctr", desc: true }]);
  const [page, setPage] = React.useState(1);
  const [showFilters, setShowFilters] = React.useState(false);
  const [selectedTags, setSelectedTags] = React.useState<Record<string, string[]>>({});
  const [selectedMedia, setSelectedMedia] = React.useState<string[]>([]);
  const [pinnedCount, setPinnedCount] = React.useState(1);

  const pinnedColumnIds = React.useMemo(
    () => tableColumns.slice(0, pinnedCount).map((c) => c.id ?? (c as { accessorKey?: string }).accessorKey ?? ""),
    [pinnedCount]
  );

  const hasSearchFilter = Boolean(filterValue);
  const hasActiveFilters = React.useMemo(() => {
    return Object.values(selectedTags).some(tags => tags.length > 0) || selectedMedia.length > 0;
  }, [selectedTags, selectedMedia]);

  const updateTagFilter = (axis: string, values: string[]) => {
    setSelectedTags(prev => ({ ...prev, [axis]: values }));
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

    if (hasSearchFilter) {
      filtered = filtered.filter((cr) =>
        cr.crName.toLowerCase().includes(filterValue.toLowerCase())
      );
    }

    if (selectedMedia.length > 0) {
      filtered = filtered.filter((cr) => cr.medium && selectedMedia.includes(cr.medium));
    }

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

  const paginatedItems = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredItems.slice(start, start + rowsPerPage);
  }, [page, filteredItems, rowsPerPage]);

  const table = useReactTable({
    data: paginatedItems,
    columns: tableColumns,
    state: { sorting, columnPinning: { left: pinnedColumnIds } },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableColumnPinning: true,
  });

  const handlePinDrag = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startCount = pinnedCount;
    const headerCells = Array.from(
      (e.currentTarget as HTMLElement).closest("tr")?.querySelectorAll("th") ?? []
    );

    const onMouseMove = (ev: MouseEvent) => {
      const deltaX = ev.clientX - startX;
      let newCount = startCount;
      let accWidth = 0;

      for (let i = startCount; i < headerCells.length && deltaX > 0; i++) {
        accWidth += headerCells[i].offsetWidth;
        if (deltaX > accWidth - headerCells[i].offsetWidth / 2) {
          newCount = i + 1;
        }
      }

      for (let i = startCount - 1; i >= 0 && deltaX < 0; i--) {
        accWidth -= headerCells[i].offsetWidth;
        if (deltaX < accWidth + headerCells[i].offsetWidth / 2) {
          newCount = i;
        }
      }

      setPinnedCount(Math.max(0, Math.min(newCount, tableColumns.length - 1)));
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, [pinnedCount]);

  const onSearchChange = React.useCallback((value?: string) => {
    setFilterValue(value ?? "");
    setPage(1);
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
                <Chip size="sm" color="primary" className="ml-1">ON</Chip>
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
            <Button isIconOnly variant={viewMode === "list" ? "solid" : "bordered"} onPress={() => setViewMode("list")}>
              <List size={16} />
            </Button>
            <Button isIconOnly variant={viewMode === "grid" ? "solid" : "bordered"} onPress={() => setViewMode("grid")}>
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
                    classNames={{ trigger: "min-h-10" }}
                  >
                    {mediaList.map((medium) => (
                      <SelectItem key={medium}>{medium}</SelectItem>
                    ))}
                  </Select>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
                  {Object.entries(tagsByAxis).map(([axis, values]) => (
                    <Select
                      key={axis}
                      label={axis}
                      size="sm"
                      selectionMode="multiple"
                      selectedKeys={new Set(selectedTags[axis] ?? [])}
                      onSelectionChange={(keys) => updateTagFilter(axis, Array.from(keys) as string[])}
                      classNames={{ trigger: "min-h-10" }}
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
        <>
          {topContent}
          <div className="mt-4 overflow-x-auto rounded-lg border border-default-200">
            <table className="w-full border-separate border-spacing-0">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => {
                  const pinnedHeaders = headerGroup.headers.filter((h) => h.column.getIsPinned());
                  const pinnedWidth = pinnedHeaders.reduce((sum, h) => sum + h.getSize(), 0);
                  return (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header, idx) => {
                        const isPinned = header.column.getIsPinned();
                        const isLastPinned = isPinned && idx === pinnedCount - 1;
                        const leftOffset = isPinned
                          ? headerGroup.headers.slice(0, idx).filter((h) => h.column.getIsPinned()).reduce((sum, h) => sum + h.getSize(), 0)
                          : 0;
                        return (
                          <th
                            key={header.id}
                            className={`px-3 py-3 text-left text-xs font-semibold text-default-500 uppercase tracking-wider bg-default-100 border-b border-default-200 relative ${
                              isPinned ? "sticky z-30 bg-default-100" : ""
                            } ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-default-700" : ""}`}
                            style={{
                              width: header.getSize(),
                              left: isPinned ? leftOffset : undefined,
                            }}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            <div className="flex items-center gap-1">
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {header.column.getIsSorted() === "asc" && <ChevronUp size={14} />}
                              {header.column.getIsSorted() === "desc" && <ChevronDown size={14} />}
                            </div>
                            {isLastPinned && (
                              <div
                                className="absolute right-0 top-0 bottom-0 w-1 bg-default-300 hover:bg-default-500 cursor-col-resize z-40 transition-colors rounded-full"
                                onMouseDown={handlePinDrag}
                                onClick={(e) => e.stopPropagation()}
                              />
                            )}
                            {!isPinned && idx === pinnedCount && pinnedCount === 0 && (
                              <div
                                className="absolute left-0 top-0 bottom-0 w-1 bg-default-300 hover:bg-default-500 cursor-col-resize z-40 transition-colors rounded-full"
                                onMouseDown={handlePinDrag}
                                onClick={(e) => e.stopPropagation()}
                              />
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  );
                })}
              </thead>
              <tbody>
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={tableColumns.length} className="px-3 py-8 text-center text-default-400">
                      クリエイティブがありません
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="cursor-pointer hover:bg-default-50 transition-colors group"
                      onClick={() => navigate(`/creatives/${row.original.crId}`)}
                    >
                      {row.getVisibleCells().map((cell, idx) => {
                        const isPinned = cell.column.getIsPinned();
                        const isLastPinned = isPinned && idx === pinnedCount - 1;
                        const leftOffset = isPinned
                          ? row.getVisibleCells().slice(0, idx).filter((c) => c.column.getIsPinned()).reduce((sum, c) => sum + c.column.getSize(), 0)
                          : 0;
                        return (
                          <td
                            key={cell.id}
                            className={`px-3 py-2 border-b border-default-100 text-sm relative ${
                              isPinned
                                ? "sticky z-10 bg-background group-hover:bg-default-50"
                                : ""
                            }`}
                            style={{
                              width: cell.column.getSize(),
                              left: isPinned ? leftOffset : undefined,
                            }}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            {isLastPinned && (
                              <div className="absolute right-0 top-0 bottom-0 w-px bg-default-300" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {bottomContent}
        </>
      ) : (
        <>
          {topContent}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-4">
            {table.getRowModel().rows.map((row) => {
              const cr = row.original;
              return (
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
              );
            })}
          </div>
          {bottomContent}
        </>
      )}
    </div>
  );
}
