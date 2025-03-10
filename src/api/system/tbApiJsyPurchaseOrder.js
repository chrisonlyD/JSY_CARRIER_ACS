import request from '@/utils/request'; // 假设您使用的是 axios 或类似的请求库

// 获取采购订单列表
export function listPurchaseOrders(params) {
  return request({
    url: '/system/jsy/purchaseOrder/list', // 替换为实际的 API 路径
    method: 'get',
    params: params,
  });
}

export function getPurchaseOrder(id) {
  return request({
    url: '/system/jsy/purchaseOrder/'+id, // 替换为实际的 API 路径
    method: 'get',
  });
}

// 添加采购订单
export function addPurchaseOrder(data) {
  return request({
    url: '/api/purchase-orders', // 替换为实际的 API 路径
    method: 'post',
    data: data,
  });
}

// 更新采购订单
export function updatePurchaseOrder(data) {
  return request({
    url: `/api/purchase-orders/${data.id}`, // 替换为实际的 API 路径
    method: 'put',
    data: data,
  });
}

// 删除采购订单
export function deletePurchaseOrder(id) {
  return request({
    url: `/api/purchase-orders/${id}`, // 替换为实际的 API 路径
    method: 'delete',
  });
}
