import request from '@/utils/request'

// 查询CMS空载具库存
export function getVehicleList(data) {
  return request({
    url: '/pda/jsy/getVehicleInventory',
    method: 'post',
    data
  })
}

// 查询载具需求单
export function getVehicleNeedList(data) {
  return request({
    url: '/system/vehicle/need/page',
    method: 'get',
    params: data
  })
}

// 更新载具需求单
export function updateVehicleNeed(data) {
  return request({
    url: '/system/vehicle/need',
    method: 'put',
    data
  })
}

// 新增载具需求单
export function addVehicleNeed(data) {
  return request({
    url: '/system/vehicle/need',
    method: 'post',
    data
  })
}

// 删除载具需求单
export function deleteVehicleNeed(ids) {
  return request({
    url: '/system/vehicle/need',
    method: 'delete',
    data: {
      ids: ids
    }
  })
}

// 同步载具需求单到CMS
export function syncToCms(data) {
  return request({
    url: '/pda/jsy/sendCmsVehicleNeedSync',
    method: 'post',
    data
  })
}

// 同步载具需求单到TMS
export function syncToTms(data) {
  return request({
    url: '/pda/jsy/sendTmsVehicleNeedSync',
    method: 'post',
    data
  })
}

// 获取包材商送货单列表
export function getDeliveryList(data) {
  return request({
    url: '/pda/jsy/getSrmPackagingDeliveryInfo',
    method: 'get',
    params: data
  })
}

// 绑定包材商送货单
export function bindDelivery(data) {
  return request({
    url: '/system/vehicle/need/bindDelivery',
    method: 'post',
    data
  })
}
