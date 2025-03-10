import request from '@/utils/request';

// 获取送货单列表
export function listDeliverySigns(params) {
  return request({
    url: '/system/jsy/deliverySign/list',
    method: 'get',
    params,
  });
}

// 获取单个送货单信息
export function getDeliverySign(id) {
  return request({
    url: '/system/jsy/deliverySign/' + id,
    method: 'get',
  });
}
