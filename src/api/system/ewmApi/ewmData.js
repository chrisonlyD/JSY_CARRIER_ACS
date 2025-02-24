import request from '@/utils/request'

// 查询EWM接口出入库同步表列表
export function listData(query) {
    return request({
        url: '/system/ewm/api/list',
        method: 'get',
        params: query
    })
}

// 查询EWM接口出入库同步表详细
export function getData(id) {
    return request({
        url: '/system/ewm/api/' + id,
        method: 'get'
    })
}


  // EWM接口出入库同步表过账改变库存
  export function stransfer(query) {
    return request({
      url: '/system/ewm/api/ids',
      method: 'get',
      params: query
    })
  }

  // 查询EWM接口出入库同步表列表
export function listEwmTransData(query) {
  return request({
      url: '/system/ewm/api/listNopage',
      method: 'get',
      params: query
  })
}

// 通过单据号查询老窖传回来的数据详情物料
export function getEwmTransData(djh) {
  return request({
    url: '/system/ewm/api/getEwmTransData/' + djh,
    method: 'get'
  })
}
//回显下一个会生成单号
export function getdhjNo(query) {
      return request({
        url: '/system/ewm/api/getdhjNo',
        method: 'get',
        params: query
      })
}

    // 查询新增页面添加托盘弹出框表格的数据
export function SelectionChangePallect(query) {
  return request({
    url: '/system/ewm/api/SelectionChangePallect',
    method: 'get',
    params: query
  })
}

// 老窖过账
export function vehicleOutAndIn(data) {
  return request({
      url: '/system/ewm/api/vehicleOut',
      method: 'post',
      data: data
  })
}
