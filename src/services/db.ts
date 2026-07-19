import { Categoria, Producto, Pedido, Gasto } from '../types';

// Key names for localStorage
const KEYS = {
  CATEGORIAS: 'resto_pwa_categorias',
  PRODUCTOS: 'resto_pwa_productos',
  PEDIDOS: 'resto_pwa_pedidos',
  GASTOS: 'resto_pwa_gastos',
  LAST_ORDER_NUM: 'resto_pwa_last_order_num',
};

// Seed Data
const DEFAULT_CATEGORIAS: Categoria[] = [
  { id: 'cat-1', nombre: 'Hamburguesas', orden: 1 },
  { id: 'cat-2', nombre: 'Pizzas', orden: 2 },
  { id: 'cat-3', nombre: 'Bebidas', orden: 3 },
  { id: 'cat-4', nombre: 'Postres', orden: 4 },
  { id: 'cat-5', nombre: 'Combos', orden: 5 },
];

const DEFAULT_PRODUCTOS: Producto[] = [
  // Hamburguesas
  { id: 'prod-1', categoriaId: 'cat-1', nombre: 'Hamburguesa Simple', descripcion: 'Carne vacuna de 120g, queso cheddar, lechuga, tomate y salsa de la casa.', precio: 7.50, disponible: true },
  { id: 'prod-2', categoriaId: 'cat-1', nombre: 'Hamburguesa Especial', descripcion: 'Doble carne, doble cheddar, panceta crujiente, huevo frito y cebolla caramelizada.', precio: 11.00, disponible: true },
  { id: 'prod-3', categoriaId: 'cat-1', nombre: 'Crispy Chicken', descripcion: 'Pechuga de pollo súper crocante, mayonesa de ajo, lechuga y pepinillos.', precio: 8.50, disponible: true },
  
  // Pizzas
  { id: 'prod-4', categoriaId: 'cat-2', nombre: 'Pizza Muzarella', descripcion: 'Salsa de tomates naturales, abundante muzzarella, orégano y aceitunas negras.', precio: 10.00, disponible: true },
  { id: 'prod-5', categoriaId: 'cat-2', nombre: 'Pizza Pepperoni', descripcion: 'Salsa de tomate, muzzarella y abundantes rodajas de pepperoni americano.', precio: 12.50, disponible: true },
  
  // Bebidas
  { id: 'prod-6', categoriaId: 'cat-3', nombre: 'Gaseosa Coca-Cola', descripcion: 'Lata de 354ml fría.', precio: 2.50, disponible: true },
  { id: 'prod-7', categoriaId: 'cat-3', nombre: 'Limonada Natural', descripcion: 'Limonada fresca exprimida en el momento con menta y jengibre.', precio: 3.50, disponible: true },
  { id: 'prod-8', categoriaId: 'cat-3', nombre: 'Cerveza Artesanal', descripcion: 'Lata de 473ml Honey o IPA local.', precio: 4.50, disponible: true },
  
  // Postres
  { id: 'prod-9', categoriaId: 'cat-4', nombre: 'Volcán de Chocolate', descripcion: 'Bizcocho tibio de chocolate relleno de fudge derretido con helado de vainilla.', precio: 5.50, disponible: true },
  { id: 'prod-10', categoriaId: 'cat-4', nombre: 'Cheesecake de Frutos Rojos', descripcion: 'Tarta de queso cremosa sobre base crocante, cubierta de salsa de frutos rojos.', precio: 5.00, disponible: true },
  
  // Combos
  { id: 'prod-11', categoriaId: 'cat-5', nombre: 'Combo Amigos', descripcion: '2 Hamburguesas Simples + Porción de papas grandes + 2 Gaseosas latas.', precio: 19.50, disponible: true },
  { id: 'prod-12', categoriaId: 'cat-5', nombre: 'Combo Pizza Familiar', descripcion: '1 Pizza Muzzarella + 1 Pizza Pepperoni + 1 Botella de gaseosa de 1.5L.', precio: 24.00, disponible: true },
];

// Let's create past dates for demo purposes
// Based on current date 2026-07-17
const DEFAULT_PEDIDOS: Pedido[] = [
  {
    id: '001',
    fecha: '2026-07-15T12:30:00Z',
    tipo: 'llevar',
    metodoPago: 'efectivo',
    subtotal: 18.50,
    descuento: 1.50,
    total: 17.00,
    detalles: [
      { pedidoId: '001', productoId: 'prod-1', nombreProducto: 'Hamburguesa Simple', cantidad: 1, precio: 7.50, subtotal: 7.50 },
      { pedidoId: '001', productoId: 'prod-2', nombreProducto: 'Hamburguesa Especial', cantidad: 1, precio: 11.00, subtotal: 11.00 },
    ],
    usuarioTurno: 'dia'
  },
  {
    id: '002',
    fecha: '2026-07-15T19:45:00Z',
    tipo: 'delivery',
    metodoPago: 'qr',
    subtotal: 24.50,
    descuento: 0,
    total: 24.50,
    detalles: [
      { pedidoId: '002', productoId: 'prod-11', nombreProducto: 'Combo Amigos', cantidad: 1, precio: 19.50, subtotal: 19.50 },
      { pedidoId: '002', productoId: 'prod-10', nombreProducto: 'Cheesecake de Frutos Rojos', cantidad: 1, precio: 5.00, subtotal: 5.00 },
    ],
    usuarioTurno: 'noche'
  },
  {
    id: '003',
    fecha: '2026-07-16T13:15:00Z',
    tipo: 'llevar',
    metodoPago: 'tarjetero',
    subtotal: 12.50,
    descuento: 0,
    total: 12.50,
    detalles: [
      { pedidoId: '003', productoId: 'prod-5', nombreProducto: 'Pizza Pepperoni', cantidad: 1, precio: 12.50, subtotal: 12.50 },
    ],
    usuarioTurno: 'dia'
  },
  {
    id: '004',
    fecha: '2026-07-16T21:00:00Z',
    tipo: 'delivery',
    metodoPago: 'pedidos ya',
    subtotal: 39.50,
    descuento: 4.50,
    total: 35.00,
    detalles: [
      { pedidoId: '004', productoId: 'prod-12', nombreProducto: 'Combo Pizza Familiar', cantidad: 1, precio: 24.00, subtotal: 24.00 },
      { pedidoId: '004', productoId: 'prod-3', nombreProducto: 'Crispy Chicken', cantidad: 1, precio: 8.50, subtotal: 8.50 },
      { pedidoId: '004', productoId: 'prod-7', nombreProducto: 'Limonada Natural', cantidad: 2, precio: 3.50, subtotal: 7.00 },
    ],
    usuarioTurno: 'noche'
  },
  {
    id: '005',
    fecha: '2026-07-17T11:20:00Z', // Today
    tipo: 'llevar',
    metodoPago: 'efectivo',
    subtotal: 10.00,
    descuento: 0,
    total: 10.00,
    detalles: [
      { pedidoId: '005', productoId: 'prod-1', nombreProducto: 'Hamburguesa Simple', cantidad: 1, precio: 7.50, subtotal: 7.50 },
      { pedidoId: '005', productoId: 'prod-6', nombreProducto: 'Gaseosa Coca-Cola', cantidad: 1, precio: 2.50, subtotal: 2.50 },
    ],
    usuarioTurno: 'dia'
  },
  {
    id: '006',
    fecha: '2026-07-17T12:45:00Z', // Today lunch
    tipo: 'llevar',
    metodoPago: 'qr',
    subtotal: 30.50,
    descuento: 2.50,
    total: 28.00,
    detalles: [
      { pedidoId: '006', productoId: 'prod-2', nombreProducto: 'Hamburguesa Especial', cantidad: 2, precio: 11.00, subtotal: 22.00 },
      { pedidoId: '006', productoId: 'prod-7', nombreProducto: 'Limonada Natural', cantidad: 1, precio: 3.50, subtotal: 3.50 },
      { pedidoId: '006', productoId: 'prod-10', nombreProducto: 'Cheesecake de Frutos Rojos', cantidad: 1, precio: 5.00, subtotal: 5.00 },
    ],
    usuarioTurno: 'dia'
  }
];

const DEFAULT_GASTOS: Gasto[] = [
  { id: 'g-1', fecha: '2026-07-14', categoria: 'Compras', proveedor: 'Distribuidora Carnes del Sur', descripcion: 'Compra mensual de carne vacuna premium y pollo para hamburguesas', monto: 180.00, metodoPago: 'Efectivo', observaciones: 'Pago contra entrega' },
  { id: 'g-2', fecha: '2026-07-15', categoria: 'Servicios', proveedor: 'Luz del Sur', descripcion: 'Factura mensual de electricidad del local principal', monto: 95.00, metodoPago: 'Transferencia' },
  { id: 'g-3', fecha: '2026-07-16', categoria: 'Gas', proveedor: 'Gas Express', descripcion: 'Recarga de 2 cilindros de gas industriales para cocina', monto: 45.00, metodoPago: 'Efectivo' },
  { id: 'g-4', fecha: '2026-07-17', categoria: 'Publicidad', proveedor: 'Meta Ads', descripcion: 'Campaña publicitaria en Instagram para combos delivery', monto: 30.00, metodoPago: 'Tarjeta', observaciones: 'Campaña fin de semana' },
  { id: 'g-5', fecha: '2026-07-17', categoria: 'Otros', proveedor: 'Librería Escolar', descripcion: 'Hojas térmicas para impresora de comandas y lapiceros', monto: 15.00, metodoPago: 'Efectivo' },
];

export const DEFAULT_GASTO_CATEGORIAS = ['Compras', 'Servicios', 'Sueldos', 'Gas', 'Publicidad', 'Otros'];

// Initialize Storage Helper
function getFromStorage<T>(key: string, defaultValue: T): T {
  const value = localStorage.getItem(key);
  if (!value) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(value);
  } catch (e) {
    console.error('Error parsing storage key:', key, e);
    return defaultValue;
  }
}

function setToStorage<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Service exports
export const dbService = {
  // ---------------------------------------------------------
  // CATEGORIAS
  // ---------------------------------------------------------
  getCategorias(): Categoria[] {
    return getFromStorage<Categoria[]>(KEYS.CATEGORIAS, DEFAULT_CATEGORIAS)
      .sort((a, b) => a.orden - b.orden);
  },

  saveCategoria(categoria: Omit<Categoria, 'id' | 'orden'> & { id?: string }): Categoria {
    const categorias = this.getCategorias();
    let updated: Categoria;

    if (categoria.id) {
      // Edit
      categorias.forEach((c) => {
        if (c.id === categoria.id) {
          c.nombre = categoria.nombre;
        }
      });
      setToStorage(KEYS.CATEGORIAS, categorias);
      updated = categorias.find(c => c.id === categoria.id)!;
    } else {
      // Create new
      const nextOrden = categorias.length > 0 ? Math.max(...categorias.map(c => c.orden)) + 1 : 1;
      updated = {
        id: `cat-${Date.now()}`,
        nombre: categoria.nombre,
        orden: nextOrden,
      };
      categorias.push(updated);
      setToStorage(KEYS.CATEGORIAS, categorias);
    }
    return updated;
  },

  deleteCategoria(id: string): void {
    const categorias = this.getCategorias().filter(c => c.id !== id);
    setToStorage(KEYS.CATEGORIAS, categorias);
    
    // Also mark products of this category as uncategorized or delete them?
    // Let's delete or re-assign to keep integrity. We can just keep them or delete.
    // Usually, it's safer to keep them but we can filter or delete them. Let's delete the products
    // to maintain standard relational cascade integrity.
    const productos = this.getProductos().filter(p => p.categoriaId !== id);
    setToStorage(KEYS.PRODUCTOS, productos);
  },

  reorderCategorias(categorias: Categoria[]): void {
    const reordered = categorias.map((cat, index) => ({
      ...cat,
      orden: index + 1
    }));
    setToStorage(KEYS.CATEGORIAS, reordered);
  },

  // ---------------------------------------------------------
  // PRODUCTOS
  // ---------------------------------------------------------
  getProductos(): Producto[] {
    return getFromStorage<Producto[]>(KEYS.PRODUCTOS, DEFAULT_PRODUCTOS);
  },

  saveProducto(producto: Omit<Producto, 'id'> & { id?: string }): Producto {
    const productos = this.getProductos();
    let updated: Producto;

    if (producto.id) {
      // Edit
      const index = productos.findIndex(p => p.id === producto.id);
      if (index !== -1) {
        productos[index] = { ...productos[index], ...producto } as Producto;
      }
      setToStorage(KEYS.PRODUCTOS, productos);
      updated = productos.find(p => p.id === producto.id)!;
    } else {
      // Create
      updated = {
        ...producto,
        id: `prod-${Date.now()}`,
      } as Producto;
      productos.push(updated);
      setToStorage(KEYS.PRODUCTOS, productos);
    }
    return updated;
  },

  deleteProducto(id: string): void {
    const productos = this.getProductos().filter(p => p.id !== id);
    setToStorage(KEYS.PRODUCTOS, productos);
  },

  // ---------------------------------------------------------
  // PEDIDOS
  // ---------------------------------------------------------
  getPedidos(): Pedido[] {
    return getFromStorage<Pedido[]>(KEYS.PEDIDOS, DEFAULT_PEDIDOS)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()); // Newest first
  },

  getNextOrderNumber(): string {
    const currentNumStr = localStorage.getItem(KEYS.LAST_ORDER_NUM);
    let nextNum = 7; // Seed has up to 006, so we start next at 7 if empty.
    if (currentNumStr) {
      nextNum = parseInt(currentNumStr, 10) + 1;
    } else {
      // Find maximum order number in existing seed data
      const orders = this.getPedidos();
      const numbers = orders.map(o => parseInt(o.id, 10)).filter(n => !isNaN(n));
      if (numbers.length > 0) {
        nextNum = Math.max(...numbers) + 1;
      }
    }
    localStorage.setItem(KEYS.LAST_ORDER_NUM, nextNum.toString());
    return nextNum.toString().padStart(3, '0');
  },

  savePedido(pedido: Omit<Pedido, 'id' | 'fecha'> & { id?: string; fecha?: string }): Pedido {
    const pedidos = this.getPedidos();
    let updated: Pedido;

    if (pedido.id) {
      // Edit existing order (rare in quick service but possible)
      const index = pedidos.findIndex(p => p.id === pedido.id);
      if (index !== -1) {
        pedidos[index] = { ...pedidos[index], ...pedido } as Pedido;
      }
      setToStorage(KEYS.PEDIDOS, pedidos);
      updated = pedidos.find(p => p.id === pedido.id)!;
    } else {
      // Create new order
      const orderNum = this.getNextOrderNumber();
      updated = {
        ...pedido,
        id: orderNum,
        fecha: new Date().toISOString(),
      } as Pedido;
      pedidos.push(updated);
      setToStorage(KEYS.PEDIDOS, pedidos);
    }
    return updated;
  },

  deletePedido(id: string): void {
    const pedidos = this.getPedidos().filter(p => p.id !== id);
    setToStorage(KEYS.PEDIDOS, pedidos);
  },

  // ---------------------------------------------------------
  // GASTOS
  // ---------------------------------------------------------
  getGastos(): Gasto[] {
    return getFromStorage<Gasto[]>(KEYS.GASTOS, DEFAULT_GASTOS)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()); // Newest first
  },

  saveGasto(gasto: Omit<Gasto, 'id'> & { id?: string }): Gasto {
    const gastos = this.getGastos();
    let updated: Gasto;

    if (gasto.id) {
      // Edit
      const index = gastos.findIndex(g => g.id === gasto.id);
      if (index !== -1) {
        gastos[index] = { ...gastos[index], ...gasto } as Gasto;
      }
      setToStorage(KEYS.GASTOS, gastos);
      updated = gastos.find(g => g.id === gasto.id)!;
    } else {
      // Create
      updated = {
        ...gasto,
        id: `gasto-${Date.now()}`,
      };
      gastos.push(updated);
      setToStorage(KEYS.GASTOS, gastos);
    }
    return updated;
  },

  deleteGasto(id: string): void {
    const gastos = this.getGastos().filter(g => g.id !== id);
    setToStorage(KEYS.GASTOS, gastos);
  },

  // Editable Expense Categories
  getGastoCategorias(): string[] {
    return getFromStorage<string[]>('resto_pwa_gasto_categorias', DEFAULT_GASTO_CATEGORIAS);
  },

  saveGastoCategorias(categorias: string[]): void {
    setToStorage('resto_pwa_gasto_categorias', categorias);
  }
};
