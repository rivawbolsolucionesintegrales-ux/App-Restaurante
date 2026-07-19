import { useMemo, useState } from 'react';
import { 
  TrendingUp, CircleDollarSign, ShoppingBasket, Receipt, 
  BarChart3, PieChart, Users, Award, Percent, ChevronDown, Calendar, ArrowUpRight, ArrowDownRight,
  Download, FileSpreadsheet
} from 'lucide-react';
import { Pedido, Gasto, Producto, Categoria } from '../types';
import { dbService } from '../services/db';

interface DashboardViewProps {
  pedidos: Pedido[];
  gastos: Gasto[];
  productos: Producto[];
  categorias: Categoria[];
  usuarioTurno?: 'dia' | 'noche';
}

type PeriodType = 'hoy' | 'semana' | 'mes' | 'todos';

export default function DashboardView({ pedidos, gastos, productos, categorias, usuarioTurno }: DashboardViewProps) {
  const [period, setPeriod] = useState<PeriodType>('mes');
  const [turnFilter, setTurnFilter] = useState<'all' | 'dia' | 'noche'>('all');

  const downloadCSVReport = () => {
    if (filteredPedidos.length === 0) {
      alert('No hay pedidos registrados en el período seleccionado para exportar.');
      return;
    }

    // CSV header row
    const headers = [
      'ID Pedido',
      'Fecha',
      'Hora',
      'Cliente',
      'Tipo de Pedido',
      'Mesa',
      'Metodo de Pago',
      'Turno',
      'Cajero',
      'Items Vendidos',
      'Subtotal (Bs.)',
      'Descuento (Bs.)',
      'Total Facturado (Bs.)'
    ];

    // CSV body rows
    const rows = filteredPedidos.map(p => {
      const orderDate = new Date(p.fecha);
      const dateStr = orderDate.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
      const timeStr = orderDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      
      // Build a human-friendly string of items purchased. Replace double quotes and commas to avoid breakages
      const itemsStr = p.detalles.map(det => `${det.nombreProducto} (x${det.cantidad})`).join('; ').replace(/"/g, '""');

      return [
        `#${p.id}`,
        dateStr,
        timeStr,
        `"${(p.cliente || 'Consumidor Final').replace(/"/g, '""')}"`,
        p.tipo === 'llevar' ? 'Para Llevar' : p.tipo === 'delivery' ? 'Delivery' : 'Mesa',
        p.mesa || 'N/A',
        p.metodoPago || 'Efectivo',
        p.usuarioTurno === 'dia' ? 'Día' : p.usuarioTurno === 'noche' ? 'Noche' : 'N/A',
        `"${(p.cajeroNombre || 'N/A').replace(/"/g, '""')}"`,
        `"${itemsStr}"`,
        p.subtotal.toFixed(2),
        p.descuento.toFixed(2),
        p.total.toFixed(2)
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Create file blob and trigger click download
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' }); // UTF-8 BOM so Excel opens accents correctly
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_ventas_${period}_turno_${turnFilter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Let's establish today's date for date operations in 2026-07-17 context
  const TODAY_STR = '2026-07-17';
  const CURRENT_MONTH_STR = '2026-07'; // July 2026

  // Helper date filters
  const filterByPeriod = <T extends { fecha: string }>(items: T[], selectedPeriod: PeriodType): T[] => {
    return items.filter(item => {
      const dateStr = item.fecha.split('T')[0]; // Extract YYYY-MM-DD
      
      if (selectedPeriod === 'hoy') {
        return dateStr === TODAY_STR;
      }
      
      if (selectedPeriod === 'semana') {
        // Last 7 days including today (2026-07-11 to 2026-07-17)
        return dateStr >= '2026-07-11' && dateStr <= '2026-07-17';
      }
      
      if (selectedPeriod === 'mes') {
        return dateStr.startsWith(CURRENT_MONTH_STR);
      }
      
      return true; // All
    });
  };

  // Filtered orders by selected turn (shift)
  const filteredPedidosByTurn = useMemo(() => {
    return pedidos.filter(p => {
      if (turnFilter === 'all') return true;
      return p.usuarioTurno === turnFilter;
    });
  }, [pedidos, turnFilter]);

  // Filtered orders & expenses
  const filteredPedidos = useMemo(() => filterByPeriod(filteredPedidosByTurn, period), [filteredPedidosByTurn, period]);
  const filteredGastos = useMemo(() => filterByPeriod(gastos, period), [gastos, period]);

  // Overall KPIs (For selected period)
  const stats = useMemo(() => {
    // Total Sales
    const ventasTotales = filteredPedidos.reduce((sum, p) => sum + p.total, 0);
    const totalDescuentos = filteredPedidos.reduce((sum, p) => sum + p.descuento, 0);
    
    // Total Expenses
    const gastosTotales = filteredGastos.reduce((sum, g) => sum + g.monto, 0);
    
    // Order Counts
    const cantPedidos = filteredPedidos.length;
    
    // Average ticket
    const ticketPromedio = cantPedidos > 0 ? (ventasTotales / cantPedidos) : 0;
    
    // Profit
    const gananciaEstimada = ventasTotales - gastosTotales;

    // Top Products count
    const productSalesMap: { [key: string]: { qty: number; totalVal: number; name: string } } = {};
    filteredPedidos.forEach(p => {
      p.detalles.forEach(det => {
        if (!productSalesMap[det.productoId]) {
          productSalesMap[det.productoId] = { qty: 0, totalVal: 0, name: det.nombreProducto };
        }
        productSalesMap[det.productoId].qty += det.cantidad;
        productSalesMap[det.productoId].totalVal += det.subtotal;
      });
    });

    const sortedProducts = Object.entries(productSalesMap)
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => b.qty - a.qty);

    const topProduct = sortedProducts[0] || { name: 'Ninguno', qty: 0 };

    // Top Category count
    const catSalesMap: { [key: string]: { qty: number; name: string } } = {};
    filteredPedidos.forEach(p => {
      p.detalles.forEach(det => {
        const prod = productos.find(pr => pr.id === det.productoId);
        if (prod) {
          const cat = categorias.find(c => c.id === prod.categoriaId);
          if (cat) {
            if (!catSalesMap[cat.id]) {
              catSalesMap[cat.id] = { qty: 0, name: cat.nombre };
            }
            catSalesMap[cat.id].qty += det.cantidad;
          }
        }
      });
    });

    const sortedCats = Object.entries(catSalesMap)
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => b.qty - a.qty);

    const topCategory = sortedCats[0] || { name: 'Ninguna', qty: 0 };

    // Group sales by day of week or day
    // Let's create an array of the last 7 days for the chart
    const last7Days = ['2026-07-11', '2026-07-12', '2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17'];
    const salesByDay = last7Days.map(day => {
      const dayOrders = filteredPedidosByTurn.filter(p => p.fecha.startsWith(day));
      const dayTotal = dayOrders.reduce((sum, p) => sum + p.total, 0);
      const dayName = new Date(day + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'short' });
      return {
        date: day,
        label: dayName.charAt(0).toUpperCase() + dayName.slice(1),
        sales: dayTotal
      };
    });

    // Sales by Category breakdown
    const categorySalesDistribution = categorias.map(cat => {
      let qty = 0;
      let sales = 0;
      filteredPedidosByTurn.forEach(p => {
        p.detalles.forEach(det => {
          const prod = productos.find(pr => pr.id === det.productoId);
          if (prod && prod.categoriaId === cat.id) {
            qty += det.cantidad;
            sales += det.subtotal;
          }
        });
      });
      return {
        id: cat.id,
        name: cat.nombre,
        qty,
        sales
      };
    }).sort((a, b) => b.sales - a.sales);

    // Expenses by Category breakdown
    const expenseCategoryDistribution = dbService.getGastoCategorias().map(cat => {
      const catExpenses = gastos.filter(g => g.categoria === cat);
      const total = catExpenses.reduce((sum, g) => sum + g.monto, 0);
      return {
        name: cat,
        total
      };
    }).filter(item => item.total > 0).sort((a, b) => b.total - a.total);

    return {
      ventasTotales,
      totalDescuentos,
      gastosTotales,
      cantPedidos,
      ticketPromedio,
      gananciaEstimada,
      topProduct,
      topCategory,
      sortedProducts: sortedProducts.slice(0, 5), // Top 5
      salesByDay,
      categorySalesDistribution,
      expenseCategoryDistribution
    };
  }, [filteredPedidos, filteredGastos, productos, categorias, filteredPedidosByTurn, gastos]);

  // Overall Fixed metrics (Specifically for today / month as asked in prompt)
  const fixedMetrics = useMemo(() => {
    const todayOrders = filteredPedidosByTurn.filter(p => p.fecha.split('T')[0] === TODAY_STR);
    const todayExpenses = gastos.filter(g => g.fecha === TODAY_STR);
    const monthOrders = filteredPedidosByTurn.filter(p => p.fecha.split('T')[0].startsWith(CURRENT_MONTH_STR));
    const monthExpenses = gastos.filter(g => g.fecha.startsWith(CURRENT_MONTH_STR));

    const vDia = todayOrders.reduce((sum, p) => sum + p.total, 0);
    const vMes = monthOrders.reduce((sum, p) => sum + p.total, 0);
    const gDia = todayExpenses.reduce((sum, g) => sum + g.monto, 0);
    const gMes = monthExpenses.reduce((sum, g) => sum + g.monto, 0);

    return {
      vDia,
      vMes,
      gDia,
      gMes,
      pDia: todayOrders.length,
      pMes: monthOrders.length
    };
  }, [filteredPedidosByTurn, gastos]);

  // SVG Chart Maximums
  const maxDaySales = Math.max(...stats.salesByDay.map(d => d.sales), 10);
  const maxCatSales = Math.max(...stats.categorySalesDistribution.map(c => c.sales), 10);
  const maxExpSales = Math.max(...stats.expenseCategoryDistribution.map(e => e.total), 10);
  const maxProdQty = Math.max(...stats.sortedProducts.map(p => p.qty), 1);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto p-4 pb-24" id="dashboard-screen">
      {/* Page Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xs">
        <div>
          <h2 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
            <TrendingUp className="w-5.5 h-5.5 text-orange-600" />
            Panel Ejecutivo
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Métricas de facturación, egresos y popularidad de menú.</p>
        </div>

        {/* Dashboard filter selectors (Shift turn and Period) */}
        <div className="flex flex-col sm:flex-row items-center gap-2 self-stretch md:self-auto justify-end">
          {/* Shift Turn Selector */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto">
            <button
              onClick={() => setTurnFilter('all')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                turnFilter === 'all'
                  ? 'bg-white text-orange-700 shadow-xs border border-orange-100'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setTurnFilter('dia')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                turnFilter === 'dia'
                  ? 'bg-white text-orange-700 shadow-xs border border-orange-100'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ☀️ Día
            </button>
            <button
              onClick={() => setTurnFilter('noche')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                turnFilter === 'noche'
                  ? 'bg-white text-orange-700 shadow-xs border border-orange-100'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🌙 Noche
            </button>
          </div>

          {/* Period Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full sm:w-auto border border-slate-200">
            {(['hoy', 'semana', 'mes', 'todos'] as const).map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-bold capitalize rounded-lg transition-all cursor-pointer ${
                  period === p
                    ? 'bg-white text-orange-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p === 'hoy' ? 'Hoy' : p === 'semana' ? '7 Días' : p === 'mes' ? 'Este Mes' : 'Todos'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CORE CARDS - MODERN HIGH-CONTRAST SECTIONS */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 mb-6">
        {/* KPI: Ventas del Día */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Ventas de Hoy</span>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 mt-1 font-mono">Bs. {fixedMetrics.vDia.toFixed(2)}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium flex items-center gap-1">
            <span className="font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-md">+{fixedMetrics.pDia} ped.</span>
            registrados hoy
          </p>
        </div>

        {/* KPI: Ventas del Mes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Ventas del Mes</span>
            <h3 className="text-xl md:text-2xl font-black text-orange-700 mt-1 font-mono">Bs. {fixedMetrics.vMes.toFixed(2)}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium flex items-center gap-1">
            <span className="font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-md">+{fixedMetrics.pMes} ped.</span>
            totales en julio
          </p>
        </div>

        {/* KPI: Gastos de Hoy */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Gastos de Hoy</span>
            <h3 className="text-xl md:text-2xl font-black text-rose-600 mt-1 font-mono">Bs. {fixedMetrics.gDia.toFixed(2)}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Registros operativos de hoy
          </p>
        </div>

        {/* KPI: Gastos del Mes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Gastos del Mes</span>
            <h3 className="text-xl md:text-2xl font-black text-rose-700 mt-1 font-mono">Bs. {fixedMetrics.gMes.toFixed(2)}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Egresos acumulados de julio
          </p>
        </div>

        {/* KPI: Ganancia Estimada */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-3xs col-span-2 md:col-span-1 flex flex-col justify-between border border-slate-800">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ganancia Estimada ({period})</span>
            <h3 className={`text-xl md:text-2xl font-black mt-1 font-mono ${stats.gananciaEstimada >= 0 ? 'text-orange-400' : 'text-rose-400'}`}>
              Bs. {stats.gananciaEstimada.toFixed(2)}
            </h3>
          </div>
          <p className="text-[10px] text-slate-300 mt-2 flex items-center gap-1">
            Facturado menos egresos
          </p>
        </div>

        {/* KPI: Ticket Promedio */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Ticket Promedio ({period})</span>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 mt-1 font-mono">Bs. {stats.ticketPromedio.toFixed(2)}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Valor medio de comandas
          </p>
        </div>

        {/* KPI: Producto Más Vendido */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Producto Estrella ({period})</span>
            <h3 className="text-base font-bold text-slate-800 mt-1 line-clamp-1">{stats.topProduct.name}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-semibold">
            {stats.topProduct.qty > 0 ? `${stats.topProduct.qty} unidades vendidas` : 'Ninguno vendido'}
          </p>
        </div>

        {/* KPI: Categoría Más Vendida */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Categoría Top ({period})</span>
            <h3 className="text-base font-bold text-slate-800 mt-1 line-clamp-1">{stats.topCategory.name}</h3>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-semibold">
            {stats.topCategory.qty > 0 ? `${stats.topCategory.qty} unidades vendidas` : 'Ninguna'}
          </p>
        </div>
      </div>

      {/* GRAPHICS PANEL - CUSTOM HIGH-CONTRAST SVG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* CHART 1: Ventas por Día (Last 7 Days) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-orange-600" />
              Ventas por Día (Histórico Reciente)
            </h4>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase">Día a Día</span>
          </div>

          {/* Simple custom SVG Column chart */}
          <div className="h-44 w-full flex items-end justify-between pt-4 pb-2 border-b border-slate-150">
            {stats.salesByDay.map((d, index) => {
              const barHeightPercent = Math.max(5, (d.sales / maxDaySales) * 100);
              return (
                <div key={index} className="flex-1 flex flex-col items-center group relative h-full justify-end px-1.5">
                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-slate-900 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-md z-10 transition-opacity whitespace-nowrap pointer-events-none">
                    Bs. {d.sales.toFixed(2)}
                  </div>
                  
                  {/* Interactive Bar */}
                  <div 
                    style={{ height: `${barHeightPercent}%` }}
                    className="w-full bg-orange-600/90 group-hover:bg-orange-600 rounded-t-md transition-all shadow-3xs"
                  />
                  
                  {/* Label */}
                  <span className="text-[10px] font-bold text-slate-500 mt-2">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold px-2">
            <span>Sáb 11 Jul</span>
            <span>Hoy Vie 17 Jul</span>
          </div>
        </div>

        {/* CHART 2: Productos más vendidos leaderboard */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-orange-600" />
              Top 5 Productos más vendidos ({period})
            </h4>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase">Leaderboard</span>
          </div>

          <div className="space-y-3.5 pt-2">
            {stats.sortedProducts.length > 0 ? (
              stats.sortedProducts.map((p, index) => {
                const widthPercent = Math.max(8, (p.qty / maxProdQty) * 100);
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <span className="text-[10px] w-4.5 h-4.5 bg-slate-100 flex items-center justify-center rounded-full font-bold text-slate-500 font-mono">
                          {index + 1}
                        </span>
                        {p.name}
                      </span>
                      <span className="font-mono text-slate-600">
                        {p.qty}u <span className="text-[10px] text-slate-400">(Bs. {p.totalVal.toFixed(2)})</span>
                      </span>
                    </div>
                    {/* Meter bar */}
                    <div className="h-3.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${widthPercent}%` }}
                        className="h-full bg-orange-600 rounded-full transition-all duration-500"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 italic py-8 text-center">No hay ventas registradas en este período.</p>
            )}
          </div>
        </div>

        {/* CHART 3: Ventas por Categoría distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-orange-600" />
              Ventas por Categoría de Menú ({period})
            </h4>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase">Estructura Menú</span>
          </div>

          <div className="space-y-3 pt-2">
            {stats.categorySalesDistribution.some(c => c.sales > 0) ? (
              stats.categorySalesDistribution.map(cat => {
                if (cat.sales === 0) return null;
                const widthPercent = (cat.sales / maxCatSales) * 100;
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{cat.name}</span>
                      <span className="font-mono text-orange-700 font-extrabold">Bs. {cat.sales.toFixed(2)}</span>
                    </div>
                    {/* Bar */}
                    <div className="h-3 bg-slate-100 rounded-lg overflow-hidden">
                      <div 
                        style={{ width: `${widthPercent}%` }}
                        className="h-full bg-orange-500 rounded-lg transition-all"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 italic py-8 text-center">No hay distribución de ventas disponible.</p>
            )}
          </div>
        </div>

        {/* CHART 4: Gastos por Categoría distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <CircleDollarSign className="w-4 h-4 text-rose-600" />
              Gastos por Categoría Operativa ({period})
            </h4>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase">Estructura Costos</span>
          </div>

          <div className="space-y-3 pt-2">
            {stats.expenseCategoryDistribution.length > 0 ? (
              stats.expenseCategoryDistribution.map(exp => {
                const widthPercent = (exp.total / maxExpSales) * 100;
                return (
                  <div key={exp.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{exp.name}</span>
                      <span className="font-mono text-rose-600 font-extrabold">Bs. {exp.total.toFixed(2)}</span>
                    </div>
                    {/* Bar */}
                    <div className="h-3 bg-slate-100 rounded-lg overflow-hidden">
                      <div 
                        style={{ width: `${widthPercent}%` }}
                        className="h-full bg-rose-500 rounded-lg transition-all"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 italic py-8 text-center">No hay gastos registrados en este período.</p>
            )}
          </div>
        </div>

      </div>

      {/* Sales Report Download Banner */}
      <div className="bg-linear-to-r from-orange-600 to-amber-600 text-white rounded-2xl p-5 mt-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="bg-white/10 p-3 rounded-xl border border-white/15">
            <Download className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm md:text-base leading-snug">Descargar Reporte Completo de Ventas</h3>
            <p className="text-xs text-white/80 mt-0.5 font-medium">Exporta las comandas del período y turno seleccionado en formato CSV compatible con Excel.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={downloadCSVReport}
            className="w-full md:w-auto px-5 py-2.5 bg-white text-orange-700 hover:bg-orange-50 font-extrabold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Descargar Reporte ({filteredPedidos.length} Pedidos)
          </button>
        </div>
      </div>

    </div>
  );
}
