export interface Categoria {
  id: string;
  nombre: string;
  orden: number;
}

export interface Producto {
  id: string;
  categoriaId: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen?: string;
  disponible: boolean;
}

export interface DetallePedido {
  pedidoId: string;
  productoId: string;
  nombreProducto: string; // Helper to show in history easily
  cantidad: number;
  precio: number;
  subtotal: number;
}

export interface Pedido {
  id: string; // Autoincremental serial string e.g. "001" or friendly ID
  fecha: string; // ISO String or similar
  cliente?: string;
  tipo: 'mesa' | 'llevar' | 'delivery';
  mesa?: string;
  metodoPago?: string; // efectivo, qr, pedidos ya, tarjetero
  subtotal: number;
  descuento: number; // optional or 0
  total: number;
  detalles: DetallePedido[];
  usuarioTurno?: 'dia' | 'noche';
  cajeroNombre?: string;
}

export interface Gasto {
  id: string;
  fecha: string; // YYYY-MM-DD
  categoria: string;
  proveedor: string;
  descripcion: string;
  monto: number;
  metodoPago: string; // Efectivo, Tarjeta, Transferencia, etc.
  observaciones?: string;
}
