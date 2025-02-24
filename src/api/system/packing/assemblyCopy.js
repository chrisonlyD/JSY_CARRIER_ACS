import request from '@/utils/request'

// 查询包材组件基础数据列表
export function listAssembly(query) {
    return request({
        url: '/system/packing/assemblyCopy/list',
        method: 'get',
        params: query
    })
}
// 查询包材组件基础数据列表
export function listAssembly1(query) {
    return request({
        url: '/system/packing/assemblyCopy/list1',
        method: 'get',
        params: query
    })
}


// 查询包材组件基础数据详细
export function getAssembly(id) {
    return request({
        url: '/system/packing/assemblyCopy/' + id,
        method: 'get'
    })
}

// 新增包材组件基础数据
export function addAssembly(data) {
    return request({
        url: '/system/packing/assemblyCopy/',
        method: 'post',
        data: data
    })
}

// 修改包材组件基础数据
export function updateAssembly(data) {
    return request({
        url: '/system/packing/assemblyCopy/',
        method: 'put',
        data: data
    })
}

// 删除包材组件基础数据
export function delAssembly(data) {
    return request({
        url: '/system/packing/assemblyCopy/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

//包材成品功能
  // 查询新增页面添加物料弹出框表格的数据
  export function SelectionChangeAssembly(query) {
    return request({
      url: '/system/packing/assemblyCopy/assemblyList',
      method: 'get',
      params: query
    })
  }



export function pickingmata(data) {
    return request({
        url: '/system/tool/api/synchronizationTrayInformation2',
        method: 'post',
        data: data
    })
}

// 包材主数据同步接口
export function receivingPalletStatus(data) {
  return request({
    url: '/system/tool/api/receivingPalletStatus',
    method: 'post',
    data: data
  })
}

