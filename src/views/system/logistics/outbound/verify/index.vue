<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="送货单NO" prop="deliveryCode" label-width="80px">
        <el-input
          v-model="queryParams.deliveryCode"
          placeholder="请输入送货单NO"
          clearable
          style="width: 150px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="送货单状态" prop="billStatus" label-width="88px">
        <el-select
          v-model="queryParams.billStatus"
          placeholder="送货单状态"
          clearable
          style="width: 150px"
        >
          <el-option
            v-for="dict in dict.type.delivery_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-circle-check"
          size="mini"
          @click="handleAddBatch"
          :disabled="multiple"
        >批量发货确认</el-button>
      </el-col>

      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-circle-check"
          size="mini"
          @click="handPushLianZhong"
          :disabled="multipleLianZhong" 
        >批量同步到联众</el-button>
      </el-col>

      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-circle-check"
          size="mini"
          @click="handUpdate"
          :disabled="disHandUpdate" 
        >修改运输单</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>


    <el-table v-loading="loading" :data="deliveryList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" width="50"/>
      <el-table-column label="送货单NO" align="center" prop="deliveryCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleAddOne(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.deliveryCode }}</a>
        </template>
        </el-table-column>
        <el-table-column label="运输单NO" align="center" prop="transportCode" />
      <el-table-column label="送货单位" align="center" prop="deliveryCustomerCode" />
      <el-table-column label="收货单位" align="center" prop="receiveCustomerCode" />
      <el-table-column label="送货日期" align="center" prop="deliveryTime" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.deliveryTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="送货单状态" align="center" prop="billStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.delivery_status" :value="scope.row.billStatus" />
        </template>
        </el-table-column>
      <el-table-column label="制单人" align="center" prop="createBy" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="150px">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

  <!-- 添加或修改生成送货单对话框   停用 -->
  <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-circle-check" size="mini" @click="submitFormOne" :disabled="multiple1" :loading ="submitLoading">发货确认</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open=false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单NO" prop="deliveryCode" label-width="120px">
              <el-input v-model="form.deliveryCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="送货日期" prop="deliveryTime" label-width="120px">
              <el-date-picker clearable v-model="form.deliveryTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择送货日期" style="width:100%" :disabled="disabledFalg">
              </el-date-picker>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单位" prop="deliveryCustomerCode" label-width="120px">
            <el-input v-model="form.deliveryCustomerCode" placeholder="请输入送货单位" style="width:100%" disabled/>
        </el-form-item>
          </el-col>
          <el-col :span="12">
          <el-form-item label="收货单位" prop="receiveCustomerCode" label-width="120px">
            <el-input v-model="form.receiveCustomerCode" placeholder="请输入收货单位" style="width:100%" disabled/>
          </el-form-item>
            </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="运输车辆" prop="pickupMan" label-width="120px">
              <el-select v-model="form.pickupMan" clearable placeholder="请选择运输车辆" filterable style="width:240px" :disabled="disabledFalg">
                <el-option v-for="(item) in pickupManList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
              <el-form-item label="车辆车牌" prop="licenseCode" label-width="120px">
                <el-input v-model="form.licenseCode" placeholder="请输入车牌" style="width:100%" />
              </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆尺寸" prop="truckSize" label-width="120px">
              <el-select v-model="form.truckSize" clearable placeholder="请选择车辆尺寸" filterable style="width:100%"
              allow-create>
                <el-option v-for="(item) in pickupManList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
              <el-form-item label="运费" prop="freight" label-width="120px">
            <el-input v-model="form.freight" placeholder="请输入配送运费" style="width:100%" onkeyup="this.value=this.value.replace(/[^\d\.]/g,'')" onafterpaste="this.value=this.value.replace(/[^\d\.]/g,'')" ></el-input>
          </el-form-item>
              </el-col>
          <el-col :span="12">
            <el-form-item label="车辆路径" prop="transportPath" label-width="120px">
              <el-input v-model="form.transportPath" placeholder="请输入配送路径" resize="none" style="width:100%"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="描述" prop="truckDesc" label-width="120px">
              <el-input v-model="form.truckDesc" placeholder="请输入内容" resize="none" style="width:100%" :disabled="disabledFalg"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="form.deliveryList1" v-loading="loadingDetail" height="300" >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
            :show-overflow-tooltip="true" />
          <el-table-column label="送货数量" align="center" key="deliveryNum" prop="deliveryNum" :show-overflow-tooltip="true"/>
          <el-table-column label="订单NO" align="center" key="saleOrderCode" prop="saleOrderCode" :show-overflow-tooltip="true"/>
        </el-table>
      </el-form>
    </el-dialog>


    <!-- 批量发货审核 -->
    <el-dialog center :title="title1" :visible.sync="open1" width="70%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel1" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  v-if="falg1" type="primary" icon="el-icon-circle-check" size="mini" @click="submitFormBatch" :loading="submitLoadingBatch">批量发货确认</el-button>
          <el-button  v-if="falg" type="primary" icon="el-icon-circle-check" size="mini" @click="submitFormOne" :disabled="multiple1" :loading="submitLoading">发货确认</el-button>
          <el-button type="primary" icon="el-icon-printer" size="mini" @click="printForm" :disabled="print1" >打印</el-button>
          <el-button v-if="falgUp" type="primary" icon="el-icon-printer" size="mini" @click="printUpdateCli" :disabled="printUpdate" :loading="submitLoadingUpdate">修改运输单</el-button>
          <el-button  type="primary" icon="el-icon-close" size="mini" @click="open1 = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输单NO" prop="ysd" label-width="120px">
              <el-input v-model="ysd" placeholder="" resize="none" style="width:100%" :disabled="true"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输公司" prop="transportCompany" label-width="120px">
              <el-input v-model="form.transportCompany" placeholder="请输入运输公司" style="width:100%"  :disabled="disabledCompany"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货单位" prop="addressTo" label-width="120px">
              <el-input v-model="form.addressTo" placeholder="" resize="none" style="width:100%" :disabled="true"/>
            </el-form-item>
          </el-col>
        </el-row> 
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="车辆尺寸" prop="truckSize" label-width="120px">
              <el-select v-model="form.truckSize" clearable placeholder="请选择车辆尺寸" filterable style="width:100%" allow-create @change="changeTruck()"   :disabled="disabledSize">
                <el-option v-for="(item) in pickupManList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆车牌" prop="licenseCode" label-width="120px">
              <el-select v-model="form.licenseCode" clearable placeholder="请输入车牌" style="width:100%" filterable allow-create  :disabled="disabledCode">
                <el-option v-for="(item) in carNumberList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
          </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
              <el-form-item label="运费" prop="freight" label-width="120px">
            <el-input v-model="form.freight" placeholder="请输入配送运费" oninput="value=value.replace(/[^\d\.]/g,'')" onafterpaste="this.value=this.value.replace(/[^\d\.]/g,'')" style="width:100%" :disabled="disabledFreight"  @input='change($event)'/>
          </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆路径" prop="transportPath" label-width="120px">
              <el-input v-model="form.transportPath" placeholder="请输入配送路径" resize="none" style="width:100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="司机姓名" prop="driverName" label-width="120px">
              <el-input v-model="form.driverName" placeholder="请输入司机姓名" resize="none" style="width:100%" :disabled="disabledName"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注" prop="truckDesc" label-width="120px">
              <el-input v-model="form.truckDesc" placeholder="请输入备注" resize="none" style="width:100%" :disabled="disabledFalg"/>
            </el-form-item>
          </el-col>
        </el-row>
        </el-form>
        <el-table border :data="venifyList" v-loading="loading1" height="300" >
          <el-table-column label="送货单NO" align="center" prop="deliveryCode" min-width="150px"></el-table-column>
          <el-table-column label="订单NO" align="center" key="tbDeliveryDetailPos[0].saleOrderCode" prop="tbDeliveryDetailPos[0].saleOrderCode" :show-overflow-tooltip="true" min-width="150px" />
          <el-table-column label="物料NO" align="center"  prop="tbDeliveryDetailPos[0].materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" prop="tbDeliveryDetailPos[0].materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="tbDeliveryDetailPos[0].materialSpecification" prop="tbDeliveryDetailPos[0].materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="送货数量" align="center" key="tbDeliveryDetailPos[0].deliveryNum" prop="tbDeliveryDetailPos[0].deliveryNum" :show-overflow-tooltip="true" min-width="100px"/>
          <el-table-column label="上车顺序" align="center" key="seqence" prop="seqence" :show-overflow-tooltip="true" min-width="150px"/>
          <el-table-column label="收货单位" align="center" key="customerFullName" prop="customerFullName" :show-overflow-tooltip="true" min-width="150px"/>
          <el-table-column label="联系人" align="center" key="contactName" prop="contactName" min-width="100px"></el-table-column>
          <el-table-column label="联系电话" align="center" key="phoneNumber" prop="phoneNumber" min-width="110px"></el-table-column>
          <el-table-column label="客户地址" align="center" key="customerDddress" prop="customerDddress" :show-overflow-tooltip="true" min-width="100px"></el-table-column>
          <el-table-column label="送货日期" align="center" key="deliveryTime" prop="deliveryTime" :show-overflow-tooltip="true" min-width="150px"/>

        </el-table>
    </el-dialog>
    
<!-- 联众 -->
    <el-dialog center :title="titleLianZhong" :visible.sync="openLianZhong" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelLianZhong" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  v-if="falgLianZhong" type="primary" icon="el-icon-circle-check" size="mini" @click="submitFormBatchLianZhong" :loading="submitLoadingBatchLianZhong">同步到联众</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="openLianZhong = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="formLianZhong" :model="formLianZhong" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输单NO" prop="" label-width="120px">
              <el-input  placeholder="自动生成" resize="none" style="width:100%" :disabled="true"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货单位" prop="addressTo" label-width="120px">
              <el-input v-model="formLianZhong.addressTo" placeholder="" resize="none" style="width:100%" :disabled="true"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="车型" prop="truckSize" label-width="120px" >
              <el-select v-model="formLianZhong.truckSize" clearable placeholder="请选择车型" filterable style="width:100%" allow-create @change="changeTruck()">
                <el-option v-for="(item) in pickupManList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="要车类型" prop="orderType" label-width="120px">
              <el-select style="width:100%" v-model="formLianZhong.orderType" placeholder="请选择要车类型" clearable  :disabled="true">
                <!-- <el-option v-for="dict in dict.type.vehicle_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" /> -->
                  <el-option v-for="item in options" :key="item.value" :label="item.label" 
                  :value="item.value" /> 
              </el-select>
          </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
        <el-col :span="12">
            <el-form-item label="要车时间" prop="requireTime" label-width="120px">
                <el-date-picker clearable  v-model="formLianZhong.requireTime" type="date" value-format="yyyy-MM-dd HH:mm:ss"
                  placeholder="请选择到货时间" style="width:100%">
                </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
              <el-form-item label="运费" prop="freight" label-width="120px">
            <el-input v-model="formLianZhong.freight" placeholder="请输入配送运费" oninput="value=value.replace(/[^\d\.]/g,'')" onafterpaste="this.value=this.value.replace(/[^\d\.]/g,'')" style="width:100%" />
          </el-form-item>
          </el-col>
        </el-row>
        
        </el-form>
        <el-table border :data="formLianZhong.orders" v-loading="loadingLianZhong" height="300" >
          <el-table-column label="送货单NO" align="center" prop="deliveryCode" min-width="150px"></el-table-column>
          <!-- <el-table-column label="订单NO" align="center" key="tbDeliveryDetailPos[0].saleOrderCode" prop="tbDeliveryDetailPos[0].saleOrderCode" :show-overflow-tooltip="true" min-width="150px" /> -->
           <el-table-column label="收货单位" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" min-width="150px"/>
          <el-table-column label="联系人" align="center" key="contactPerson" prop="contactPerson" min-width="100px"></el-table-column>
          <el-table-column label="联系电话" align="center" key="consigneePhone" prop="consigneePhone" min-width="110px"></el-table-column>
          <el-table-column label="客户地址" align="center" key="deliveryAddress" prop="deliveryAddress" :show-overflow-tooltip="true" min-width="100px"></el-table-column>
          <el-table-column label="托数" align="center" key="palletQty" prop="palletQty"  :show-overflow-tooltip="true" width="150"  >
            <template slot-scope="scope">
              <el-input   v-model="scope.row.palletQty" type="text" size="small"  maxLength = '10'
                    oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入整托数量" required />
              </template>
          </el-table-column>
          <el-table-column label="出发地联系人" align="center" key="consignor" prop="consignor"  :show-overflow-tooltip="true" width="150"  >
            <template slot-scope="scope">
              <el-input   v-model="scope.row.consignor" type="text" size="small"  maxLength = '20' placeholder="请输入出发地联系人" required />
              </template>
          </el-table-column>
          <el-table-column label="出发地联系人电话" align="center" key="consignorPhone" prop="consignorPhone"  :show-overflow-tooltip="true" width="150"  >
            <template slot-scope="scope">
              <el-input   v-model="scope.row.consignorPhone" type="text" size="small"  maxLength = '20' placeholder="请输入出发地联系人号码" required />
              </template>
          </el-table-column>
          <el-table-column label="出发地址" align="center" key="departureLocation" prop="departureLocation"  :show-overflow-tooltip="true" width="150"  >
            <template slot-scope="scope">
              <el-input   v-model="scope.row.departureLocation" type="text" size="small"  maxLength = '20' placeholder="请输入出发地址" required />
              </template>
          </el-table-column>
        </el-table>
    </el-dialog>




    <!-- 批量同步运输系统审核  ？？？？ -->
    <el-dialog center :title="title2" :visible.sync="open2" width="70%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel2" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  v-if="falg2" type="primary" icon="el-icon-circle-check" size="mini" @click="submitFormBatch"  >同步到联众</el-button>
          <el-button  v-if="falg3" type="primary" icon="el-icon-circle-check" size="mini" @click="submitFormOne" :disabled="multiple1" :loading ="submitLoading">发货确认</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
      <el-row :gutter="20">
        <el-col :span="24">
            <el-form-item label="总托数" prop="truckDesc" label-width="120px">
              <el-input v-model="form.truckDesc" placeholder="请输入托数" resize="none" style="width:240px" :disabled="disabledFalg"/>
            </el-form-item>
          </el-col>
        </el-row>
        </el-form>
        <el-table border :data="venifyList1" v-loading="loading2" height="300" >
          <el-table-column label="送货单NO" align="center" prop="deliveryCode" min-width="150px"></el-table-column>
          <el-table-column label="收货单位" align="center" key="customerFullName" prop="customerFullName" :show-overflow-tooltip="true" min-width="150px"/>
          <el-table-column label="联系人" align="center" key="contactName" prop="contactName" min-width="100px"></el-table-column>
          <el-table-column label="联系电话" align="center" key="phoneNumber" prop="phoneNumber" min-width="110px"></el-table-column>
          <el-table-column label="客户地址" align="center" key="customerDddress" prop="customerDddress" :show-overflow-tooltip="true" min-width="100px"></el-table-column>
          <el-table-column label="省份" align="center" key="province" prop="province"  :show-overflow-tooltip="true" min-width="100">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.province" type="text" size="small"   placeholder="请输入省份" required maxLength = '10' />
          </template>
        </el-table-column>
        <el-table-column label="市" align="center" key="city" prop="city"  :show-overflow-tooltip="true" min-width="100">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.city" type="text" size="small"   placeholder="请输入市" required maxLength = '10' />
          </template>
        </el-table-column>
        <el-table-column label="区县" align="center" key="county" prop="county"  :show-overflow-tooltip="true" min-width="100">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.county" type="text" size="small"   placeholder="请输入区县" required maxLength = '10' />
          </template>
        </el-table-column>
        </el-table>
        <!-- <pagination
      v-show="total1>0"
      :total="total1"
      :page.sync="queryParams1.pageNum"
      :limit.sync="queryParams1.pageSize"
      @pagination="handleVerify"
    /> -->
    </el-dialog>


      <!-- 打印样式 -->
    <div id="printDiv" style="display:none">
      <table id="printTable" width="750px" height="100px" align="center" style="border-collapse:collapse;" >
        <thead>
          <tr  height="35px">
            <th align="center" valign="middle" colspan="7" style="border:1px solid black;" >
           四川共丰供应链有限公司运输单
           </th>
          </tr>
          <tr align="center" valign="middle" height="25px">
            <td width="20%" align="center" vertical-align="middle"  rowspan="4" style="border:1px solid black;position: relative;" ><img :src="logo" style="position: absolute;top:32px;left:0px;width:100%;height:auto;" /></td>
            <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">运输单号: {{this.ysd}}</td>
            <td width="40%" align="left" colspan="4" style="padding-left:10px;border:1px solid black;font-size: 12px;">车牌: {{form.licenseCode  }}</td>
          </tr>

          <tr align="center" valign="middle" height="25px">
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">车型: {{ form.truckSize }}</td>
        <td width="40%" align="left" colspan="4" style="padding-left:10px;border:1px solid black;font-size: 12px;">运输路径: {{ form.transportPath }}</td>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">运费: {{ form.freight }}</td>
        <td width="40%" align="left" colspan="4" style="padding-left:10px;border:1px solid black;font-size: 12px;">日期: {{time}}</td>
      </tr>
      <tr height="25px">  
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">司机: {{ form.driverName }}</td>
        <td align="left" colspan="4" style="padding-left:10px;border:1px solid black;font-size: 12px;">备注(车辆联系人电话):{{ form.truckDesc }}</td>
      </tr>

     <tr align="center"  height="25px" valign="middle">

      <th  width="14%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">送货单号</th>
      <th  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">客户名称</th>
      <th  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">交货地址</th>
      <th  width="5%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">顺序</th>
      <th  width="8%"  align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">联系人</th>
      <th  width="12%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">电话</th>
      <th  width="16%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">组件号</th>
      </tr>
    </thead>
    <tbody >
       <tr align="center" height="25px" valign="middle" v-for="item in this.dayinList">
        <td  width="14%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.deliveryCode}}</td>
          <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" >{{item.customerFullName}}</td>
          <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.customerDddress}}</td>
          <td  width="5%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.seqence}}</td>
          <td width="8%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.contactName}}</td>
          <td  width="12%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.phoneNumber}}</td>
          <td  width="16%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.packingMaterialAssemblyCode}}</td>
        </tr>
        <tr v-if="dayinList.length % printRowNum != 0" align="center" height="25px" valign="middle" v-for="indx of (printRowNum - this.dayinList.length % printRowNum)">
          <td  width="14%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
          <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
          <td   width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
          <td   width="5%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
          <td   width="8%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
          <td  width="12%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
          <td  width="16%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
        </tr>
    </tbody>
    <tfoot>
        <tr align="center" valign="middle" height="25px">
          <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;" >制单人： {{this.niackName}}</th>
          <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;">发货人：</th>
          <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"  colspan="3">物流公司: </th>
          <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2">客户签收: </th>
        </tr>
        <tr align="center" valign="middle" height="25px">
          <th width="100%" colspan="7" style="text-align:center;height:auto;border:1px solid black;font-size: 12px;" tindex="1">第<font tdata="PageNO"  color="blue">##</font>页/共<font tdata="PageCount"  color="blue">##</font>页</th>
        </tr>
        </tfoot>
      </table>

    </div>
  </div>
</template>

<script>
import logoImg from '@/assets/logo/logo.png'
import { listverify,getDelivery,getVerify,submitVenify,getDeliveryCode,getCarNumber,getYsdNo,getYsdNo1,useTruckApply,updateTruck} from "@/api/system/logistics/outbound/delivery";
// import {updateTruck} from "@/api/system/logistics/outbound/truck";
import {getCustomer,selectDeliveryId} from "@/api/system/customer";
import {getStatistics } from "@/api/system/webSocket";
import { getLodop } from '@/api/system/LodopFuncs'
import QRCode from 'qrcodejs2'
import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";
import { options } from 'runjs';
export default {
  name: "Verify",
  dicts: ['delivery_status','vehicle_order_type'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_verify',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号
      options:[
        {value:'1',label:'载具发货'},
      ],
      submitLoading: false,
      submitLoadingBatch:false,
      submitLoadingBatchLianZhong:false,
      submitLoadingUpdate:false,
      dayinList:[],
      printRowNum: 7,
      time:null,
      ysd:null,
      Remark:null,
      niackName:null,
      logo: logoImg,
      falg:false,
      falg1:false,
      falgLianZhong:false,
      falg2:false,
      falg3:false,
      falgUp: false,
      deliveryCodeArr:[],
      idss:[],
      venifyList:[],
      venifyList1:[],
      orders:[],
      disabledFalg:false,
      disabledName:false,
      disabledSize: false,
      disabledFreight: true,
      disabledCode: true,
      disabledCompany: true,
      dis: false,
      pickupManList:[],
      carNumberList:[],
      deliveryDizhi:[],

      dateRange: [],
      // 遮罩层
      loading: true,
      loadingDetail:true,
      loading1:true,
      loading2:true,
      loadingLianZhong: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple1: true,
      disHandUpdate: true,
      print1:true,
      printUpdate:true,
      multiple: true,
      multipleLianZhong: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      total1: 0,
      // 生成送货单表格数据
      deliveryList: [],
      // 弹出层标题
      title: "",
      title1: "",
      titleLianZhong:"",
      title2: "",
      // 是否显示弹出层
      open: false,
      open1: false,
      openLianZhong: false,
      open2: false,
      //新增表格参数
      queryParams1:{
        pageNum: 1,
        pageSize: 10,
      },
      // 查询参数
      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        deliveryCode: null,
        phoneNumber: null,
        contactName: null,
        customerDddress: null,
        billStatus:null,
      },
      // 表单参数
      form: {
        transportType: '2',//发货出库
        driverName: null,
        truckSize: null,
        licenseCode: null,
        transportCompany: null,
        addressTos: [],//目的地
        addressTo: null,//目的地
        venifyList: []
      },
      //联众参数
      formLianZhong: {
        truckSize: null,
        orderType: '1',
        needTime: null,
        freight: null,
        orders: []
      },
      //修改参数
      formUpdate: {
        driverName: null,
        truckSize: null,
        licenseCode: null,
        transportCompany: null,
        transportPath: null,
        freight: null,
        transportCode: null,
        remark: null
      },

      // 表单校验
      rules: {
         truckSize: [
           { required: true, message: "请选择车辆尺寸", trigger: "change" }
         ],
        transportPath: [
          { required: true, message: "请填写配送路径", trigger: "blur" }
        ],
        driverName: [
           { required: true, message: "请填写司机姓名", trigger: "blur" }
        ],
         licenseCode: [
           { required: true, message: "请填写配送车牌", trigger: "change" }
         ],
        orderType: [
          {required: true, message: "请选择订单类型", trigger: "blur"}
        ],
        requireTime: [
          {
            required: true, message: "请选择用车时间", trigger: "blur"
          }
        ]
      }
    };
  },
  created() {
    this.getList();
    this.handdeliveryCode();
    // this.getYsdNo();
    this.getNowTime();
  },
  destroyed() {
    //释放单据号
    this.releaseClash();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },

    /** 查询生成送货单列表 */
    getList() {
      this.loading = true;
      listverify(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        for(let i=0; i<response.rows.length;i++){
            response.rows[i].receiveCustomerCode="("+response.rows[i].receiveCustomerCode+")"+response.rows[i].customerName
        }
        this.deliveryList =  response.rows;
        this.total =  response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      //释放单据号
      this.releaseClash();
      this.multiple1=true;
      this.print1 = true;
      this.disabledFalg=false;
      this.disabledCompany = false;
      this.disabledCode = false;
      this.disabledFreight  = false;
      this.disabledName = false;
      this.disabledSize = false;
    },
    // 取消按钮
    cancel1() {
      this.multiple1=true;
      this.print1 = true;
      this.open1 = false;
      this.reset();
      this.ysd = null;
      this.venifyList=[];
      this.formLianZhong.orders = [];
      this.queryParams1.idss=[];
      this.idss=[];
      this.falg=false;
      this.falg1=false;
      this.falgUp = false;
      this.disabledCompany = false;
      this.disabledCode = false;
      this.disabledFreight  = false;
      this.disabledName = false;
      this.disabledSize = false;
      //释放单据号
      this.releaseClash();
    },
    cancelLianZhong(){
      this.openLianZhong = false;
      this.falgLianZhong=false;
      this.formLianZhong.orders = [];
      //释放单据号
      this.releaseClash();
    },
    cancel2(){
      this.open2 = false;
      this.reset();
      this.venifyList=[];
      this.falg2=false;
      this.falg3=false;
      //释放单据号
      this.releaseClash();
    },
    // 表单重置
    reset() {
      this.form = {
        driverName:null,
        truckSize: null,
        licenseCode: null,
        transportCompany: null,
        addressTos:[],//目的地
        addressTo:null,//目的地
        phoneNumber: null,
        customerDddress: null,
        contactName: null,
        id: null,
        transportType: '2', //发货出库
        deliveryCode: null,
        pickupCode: null,
        saleOrderCode: null,
        deliveryCustomerCode: null,
        receiveCustomerCode: null,
        deliveryTime: null,
        pickupMan: null,
        transportPath: null,
        needTime: null,
        billStatus: "0",
        truckDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        deliveryList1:[],
        deliveryCodes:[],
        venifyList:[],
        packingMaterialAssemblyCode:null
      };
      this.resetForm("form");
      this.resetForm("formLianZhong");
      this.formLianZhong= {
        orders:[]
      };
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 取消所有选中的项
    clearSelection() {
      // this.$refs.table.clearSelection();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.deliveryDizhi=selection
      this.single = selection.length!==1
      this.multiple = !selection.length
      this.multipleLianZhong = !selection.length
      this.disHandUpdate = !selection.length
    },
    /** 批量发货审核 */
    async handleAddBatch() {
      this.falg1=true;
      this.falg=false;
      this.falgUp = false;
      this.disabledName = false;
      this.disabledFreight = false;
      this.disabledCode = false;
      this.disabledCompany = false;
      this.disabledSize = false;
      this.reset();
      let Code = this.deliveryDizhi[0].transportCode;
      // this.form.truckSize = "11111";
      
      this.queryParams1.idss= this.deliveryDizhi[0].id+'';

      for(let i=0;i<this.deliveryDizhi.length;i++){
        let deliveryDiZhiNode = this.deliveryDizhi[i];
         this.idss.push(deliveryDiZhiNode.id);
         this.form.deliveryCodes.push(deliveryDiZhiNode.deliveryCode);
         this.form.addressTos.push(deliveryDiZhiNode.receiveCustomerCode.split(")")[1]);
         if(deliveryDiZhiNode.billStatus !== "0" && deliveryDiZhiNode.billStatus !== "4"){
          this.$modal.msgError("操作失败,选中送货单不是未发货的送货单");
          return;
         }
         if(deliveryDiZhiNode.billStatus == "4" || deliveryDiZhiNode.billStatus == "0"){
          if(deliveryDiZhiNode.transportCode !== Code){
            this.$modal.msgError("操作失败,运输单不一致");
            return;
          }
         }
      }

      this.ysd = (Code==null||Code==''||typeof(Code)=="undefined")?"自动生成":Code;
      //根据ID查询已选的数据且是已派车状态的的车牌等信息回显
      if(this.deliveryDizhi[0].billStatus == "4"){
        this.bill = this.deliveryDizhi[0].billStatus
        getVerify(this.queryParams1).then(response => {
          for(let x=0; x<response.rows.length;x++){
            this.form.truckSize = response.rows[x].truckSize;
            this.form.freight = response.rows[x].freight;
            this.form.transportCompany = response.rows[x].transportCompany;
            this.form.licenseCode = response.rows[x].licenseCode;
            this.form.driverName = response.rows[x].driverName;
            this.disabledName = true;
            this.disabledFreight = true;
            this.disabledCode = true;
            this.disabledCompany = true;
            this.disabledSize = true;
        }
      });
      }

      const uniqueArr1 = this.form.addressTos.filter((item, index) => this.form.addressTos.indexOf(item) === index);
      this.form.addressTo = uniqueArr1.join(',');

      for(let i=0;i<this.deliveryDizhi.length;i++) {
        let deliveryDiZhiNode = this.deliveryDizhi[i];
        //////////////释放上一个单据 Start//////////////////
        await this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(deliveryDiZhiNode.deliveryCode);
        //
        if (!verifyFlag) {
          //禁止选择
          this.currBusiBillCode = null;
          return;
        }
      }
      //////////////释放上一个单据 End//////////////////
     
      this.open1 = true;
      this.loading1=true;
      this.handleVerify();
      this.loading1=false;
      this.submitLoading = false;
      this.submitLoadingUpdate = false;
      this.submitLoadingBatch = false;
      this.title1 = "运输单详情";
    },

    /**
     * 修改按钮
     */
    async handUpdate(){
      this.falgUp = true;

      this.disabledName = false;
      this.disabledFreight = false;
      this.disabledCode = false;
      this.disabledCompany = false;
      this.disabledSize = false;
      this.print1 = false;
      this.submitLoadingUpdate = true;
      this.printUpdate = false;
      this.reset();
    
      if(this.deliveryDizhi.length > 1){
        this.$modal.msgError("修改运输单,请勿多选运输单进行操作");
        return;
      }
      if(this.deliveryDizhi[0].billStatus !== '4' && this.deliveryDizhi[0].billStatus !== '1' && this.deliveryDizhi[0].billStatus !== '2'){
        this.$modal.msgError("选中单据并不是已发货或者已派车或者已收货的单据");
        return;
      }
      this.ysd = this.deliveryDizhi[0].transportCode;
      this.form.addressTo = this.deliveryDizhi[0].customerName;
      //设置id
      for(let i=0;i<this.deliveryDizhi.length;i++){
         this.idss.push(this.deliveryDizhi[i].id);
     }

      //根据ID查询数据的详细信息
      this.queryParams1.idss= this.deliveryDizhi[0].id+'';
      getVerify(this.queryParams1).then(response => {
          for(let x=0; x<response.rows.length;x++){
            this.form.truckSize = response.rows[x].truckSize;
            this.form.freight = response.rows[x].freight;
            this.form.transportCompany = response.rows[x].transportCompany;
            this.form.licenseCode = response.rows[x].licenseCode;
            this.form.driverName = response.rows[x].driverName;
            this.form.transportPath =  response.rows[x].transportPath;
            this.form.truckDesc = response.rows[x].truckDesc;
        }
        // this.venifyList=response.rows;
      });

      this.open1 = true;
      this.loading1=true;
      this.handleVerify();
      this.loading1=false;
      this.submitLoadingUpdate = false;
      this.title1 = "修改运输单详情";
    },



    //联众
    async handPushLianZhong(){
       this.falgLianZhong=true;
      // this.falg=false;
      this.reset();
      this.formLianZhong.orderType = '1';
      for(let i=0;i<this.deliveryDizhi.length;i++){
        let deliveryDiZhiNode = this.deliveryDizhi[i];
        //  this.idss.push(deliveryDiZhiNode.id);
         this.form.deliveryCodes.push(deliveryDiZhiNode.deliveryCode);
         this.form.addressTos.push(deliveryDiZhiNode.receiveCustomerCode.split(")")[1]);
         if(deliveryDiZhiNode.billStatus !== "0"){
          this.$modal.msgError("操作失败,选中送货单不是未发货的送货单");
          return;
         }
      }
      const uniqueArr1 = this.form.addressTos.filter((item, index) => this.form.addressTos.indexOf(item) === index);
      this.form.addressTo = uniqueArr1.join(',');

      for(let i=0;i<this.deliveryDizhi.length;i++) {
        let deliveryDiZhiNode = this.deliveryDizhi[i];
        //////////////释放上一个单据 Start//////////////////
        await this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(deliveryDiZhiNode.deliveryCode);
        //
        if (!verifyFlag) {
          //禁止选择
          this.currBusiBillCode = null;
          return;
        }
      }
      //////////////释放上一个单据 End//////////////////
      this.openLianZhong = true;
      this.loadingLianZhong=true;
      this.handleVerifyLianZhong();
      this.loadingLianZhong=false;
      this.submitLoadingBatchLianZhong = false;
      this.titleLianZhong = "同步联众数据";
    },
    /** 批量审核 */
    async handleAddOne(row) {
        // if(row.billStatus !== "0" && row.billStatus !== "4"){
        //   this.$modal.msgError("操作失败,选中送货单不是未发货的送货单");
        //   return;
        //  }
         if(row.billStatus == "4"){
          this.disabledName = true;
          this.disabledFreight = true;
          this.disabledCode = true;
          this.disabledCompany = true;
          this.disabledSize = true;
          this.multiple1 = false;
          this.print1 = false;
         }else if(row.billStatus == "0"){
          this.disabledCompany = false;
          this.disabledFreight = false;
          this.disabledCode = false;
          this.multiple1 = false;
          this.print1 = true;
         }else{
          this.disabledName = true;
          this.disabledFreight = true;
          this.disabledCode = true;
          this.disabledCompany = true;
          this.disabledSize = true;
          this.multiple1 = true;
          this.print1 = false; 
         }
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.deliveryCode);

      //
      if(!verifyFlag){
        //清空表格数据
        this.form.saleList = []
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      this.falg1=false;
      this.falg=true;
      this.falgUp = false;
      this.reset();
      this.deliveryCodeArr=[row.deliveryCode];
      this.queryParams1.idss= row.id+'';
      this.open1 = true;
      this.loading1 = true;
        getVerify(this.queryParams1).then(response => {
          for(let i=0; i<response.rows.length;i++){
             response.rows[i].receiveCustomerCode="("+response.rows[i].receiveCustomerCode+")"+response.rows[i].customerName
             response.rows[i].phoneNumber = response.rows[i].phoneNumber
             response.rows[i].contactName = response.rows[i].contactName
        }
          this.form = response.rows[0];
          this.$set(this.form, "truckDesc", response.rows[0].remark);
          this.$set(this.form, "addressTo", response.rows[0].receiveCustomerCode.split(")")[1]);
          this.$set(this.form, "driverName", response.rows[0].driverName);
          this.$set(this.form, "transportCompany", response.rows[0].transportCompany);


          this.venifyList=response.rows;
          this.dayinList=this.venifyList
          let arr1 = []; //存id
	        let newArr = []; //存新数组
        	for(let i in this.dayinList){
		      if(arr1.indexOf(this.dayinList[i].deliveryCode) == -1){
            arr1.push(this.dayinList[i].deliveryCode);
            newArr.push(this.dayinList[i]);
          }
	    }
      //this.ysd = response.rows[0].transportCode;
      this.ysd = (row.transportCode==null||row.transportCode==""||typeof(row.transportCode)=='undefined')?"自动生成":row.transportCode;
        
      this.dayinList=newArr
      this.open1 = true;
      this.title1 = "运输单详情";
      this.total1 = response.total;
      this.loading1 = false;
      });
      if(row.billStatus==0){
        this.multiple1=false;
      }
    },
    //批量审核列表
    handleVerify(){
      this.queryParams1.idss = this.idss+'';
      getVerify(this.queryParams1).then(response => {
          this.loading1 = true;
          for(let i=0; i<response.rows.length;i++){
          //  response.rows[i].receiveCustomerCode="("+response.rows[i].receiveCustomerCode+")"+response.rows[i].customerName
            response.rows[i].phoneNumber = response.rows[i].phoneNumber
            response.rows[i].contactName = response.rows[i].contactName
            response.rows[i].receiveCustomerCode = response.rows[i].customerFullName
          }
          this.venifyList=response.rows;
          this.dayinList=this.venifyList
          let arr1 = []; //存id
	        let newArr = []; //存新数组
        	for(let i in this.dayinList){
		      if(arr1.indexOf(this.dayinList[i].deliveryCode) == -1){
            arr1.push(this.dayinList[i].deliveryCode);
            newArr.push(this.dayinList[i]);
          }
	    }
        this.dayinList=newArr
        this.total1 = response.total;
        this.loading1 = false;

      });
    },
    /**
     * 联众数据同步
     */
    handleVerifyLianZhong(){
      this.queryParams1.idss= this.ids+'';
       getVerify(this.queryParams1).then(response => {
          this.loadingLianZhong = true;
          this.formLianZhong.orders = [];
          for(let i=0; i<response.rows.length;i++){
            let newArr = []; //存新数组
            if(i == 0){
              let entity = {
                "customerName": response.rows[i].customerFullName,
                "contactPerson": response.rows[i].contactName,
                "consigneePhone": response.rows[i].phoneNumber,
                "deliveryAddress": response.rows[i].customerDddress,
                "deliveryCode": response.rows[i].deliveryCode,
              }
              this.formLianZhong.orders.push(entity);
            }else{
              if(response.rows[i].deliveryCode != response.rows[i-1].deliveryCode){
                  let entity = {
                  "customerName": response.rows[i].customerFullName,
                  "contactPerson": response.rows[i].contactName,
                  "consigneePhone": response.rows[i].phoneNumber,
                  "deliveryAddress": response.rows[i].customerDddress,
                  "deliveryCode": response.rows[i].deliveryCode,
                }
              this.formLianZhong.orders.push(entity);
              }
            }
          }
          this.loadingLianZhong = false;
      });
    },

    handleVerify1(){
      this.loading2 = true;
      this.queryParams1.idss= this.idss+'';
      getVerify(this.queryParams1).then(response => {
        this.venifyList1 = response.rows;
        this.loading2 = false;
      });
    },
    //回显送货单NO和运输车辆
    handdeliveryCode(){
      getDeliveryCode().then(response => {
         this.pickupManList=(response.data.tbTrucks.map(item => item.truckSize))
         this.pickupManList = [...new Set(this.pickupManList)]
      });
      // getCustomer(id).then(response => {
      //   this.form = response.data;
      // });
     },
     changeTruck(){
      getCarNumber(this.form).then(response =>{
        this.carNumberList = (response.data.map(item =>item.licenseCode))

      });
     },


    //强制刷新
     change(){
      this.$forceUpdate();  
     },

     
    /** 点击送货单 */
    handleUpdate(row) {
      this.disabledFalg=true;
      this.dis = true;
      this.reset();
      this.deliveryCodeArr=[row.deliveryCode];
      const id = row.id || this.ids
      getDelivery(id).then(response => {
        this.loadingDetail=true;
        this.form = response.data;
        this.form.deliveryList1=response.data.tbDeliveryDetailPos;
        // this.form.pickupMan="("+response.data.pickupMan+")"+response.data.tbTrucks[0].truckBrand+response.data.tbTrucks[0].truckSize;
        this.form.receiveCustomerCode="("+response.data.receiveCustomerCode+")"+response.data.customerName;
        response.rows[i].phoneNumber = response.rows[i].phoneNumber
        response.rows[i].contactName = response.rows[i].contactName
        //customerFullName
        response.rows[i].customerDddress = response.rows[i].customerDddress
        this.open = true;
        this.title = "送货单审核";
        this.loadingDetail=false;
      });
      if(row.billStatus==0){
        this.multiple1=false;
      }
    },
    /** 批量提交审核 */
    submitFormBatch() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.$modal.confirm('是否确认审核', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.submitLoadingBatch = true;
          this.form.transportType = '2';
          this.form.ysd = this.deliveryDizhi[0].transportCode;
          submitVenify(this.form).then(response => {
              this.$modal.msgSuccess(response.msg);
              this.open = false;
              this.open1 = false;
              this.submitLoadingBatch = false;
              this.getList();
              this.clearSelection();
              // this.releaseClash();
              getStatistics().then(response => {
              });
            }).catch(() => {
              this.submitLoadingBatch = false;
            });
        }).catch(() => {
            this.submitLoadingBatch = false;
        });
        }
      });
    },

  submitFormBatchLianZhong(){
    this.$refs["formLianZhong"].validate(valid => {
        if (valid) {
          this.$modal.confirm('是否确认同步至联众平台', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.submitLoadingBatchLianZhong = true;
          useTruckApply(this.formLianZhong).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.cancelLianZhong = false;
              this.openLianZhong = false;

              this.submitLoadingBatchLianZhong = false;
              this.getList();
              this.clearSelection();
            }).catch(() => {
              this.submitLoadingBatchLianZhong = false;
            });
        }).catch(() => {
            this.submitLoadingBatchLianZhong = false;
        });
        }
      });
    },

    /** 单条提交审核 */
    submitFormOne() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.$modal.confirm('是否确认审核', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.submitLoading = true;
          this.form.deliveryCodes=this.deliveryCodeArr;
          this.form.transportType = '2';
          if(this.ysd == '自动生成'){
            this.form.ysd = null;
          }else{
            this.form.ysd = this.ysd;
          }
          submitVenify(this.form).then(response => {
            this.$modal.msgSuccess(response.msg);
            this.open = false;
            this.open1 = false;
            this.submitLoading = false;
            this.deliveryCodeArr=[];
            this.getList();
            this.clearSelection();
            // this.releaseClash();
            getStatistics().then(response => {
            });
          }).catch(() => {
            this.submitLoading = false;
          });
        }).catch(() => {
            this.submitLoading = false;
        });
        }
      });
    },

/** 修改请求 */
  printUpdateCli() {
        this.$refs["form"].validate(valid => {
          if (valid) {
            this.$modal.confirm('是否确认修改运输单', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.submitLoadingUpdate = true;

            this.formUpdate.driverName = this.form.driverName;
            this.formUpdate.truckSize = this.form.truckSize;
            this.formUpdate.licenseCode = this.form.licenseCode;
            this.formUpdate.transportCompany = this.form.transportCompany;
            this.formUpdate.transportPath = this.form.transportPath;
            this.formUpdate.freight = this.form.freight;
            this.formUpdate.remark = this.form.remark;
            this.formUpdate.transportCode = this.deliveryDizhi[0].transportCode
            updateTruck(this.formUpdate).then(response => {
                this.$modal.msgSuccess(response.msg);
                this.open = false;
                this.open1 = false;
                this.submitLoadingUpdate = false;
                this.getList();
                this.clearSelection();
                // this.releaseClash();
                getStatistics().then(response => {
                });
              }).catch(() => {
                this.submitLoadingUpdate = false;
              });
          }).catch(() => {
              this.submitLoadingUpdate = false;
          });
        }
      });
    },


    /** 打印标签 */
    printForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
            this.$refs["form"].validate(valid => {
              if (valid) {
                // if(this.falg1==true || (this.falg==true && this.multiple1==false)){
                //
                // }
                if(this.ysd == null || this.ysd == ""){
                  this.$modal.msgWarning("送货单号不能为空，请发货确认后再打印");
                  return false;
                }
                const LODOP = getLodop()
                if (LODOP) {
                  var strBodyStyle = '<style>'
                  strBodyStyle += "table#printTable{border-collapse:collapse;}#printTable tr td{border:1px solid black;}#printTable thead tr th{border:1px solid black;}#printTable tbody tr td{border:1px solid black;}#printTable tfoot tr th{border:1px solid black;}"
                  strBodyStyle += '</style>' //设置打印样式
                  var strFormHtml = strBodyStyle + document.getElementById('printDiv').innerHTML   //获取打印内容
                  LODOP.PRINT_INIT("拣货单")  //初始化
                  //  LODOP.NewPage();
                  // LODOP.SET_PRINTER_INDEX(-1);
                  LODOP.SET_PRINT_PAGESIZE(1, 2400, 1400, ""); //设置横向
                  // LODOP.ADD_PRINT_HTM('3%', '5%', '98%', '50%', strFormHtml)    //设置打印内容
                  let perPageHeight = this.printRowNum * 30;
                  LODOP.ADD_PRINT_TABLE(20, 5, 500, perPageHeight, strFormHtml)    //设置打印内容
                  LODOP.SET_PREVIEW_WINDOW(2, 0, 0, 1400, 800, '')  //设置预览窗口模式和大小
                  LODOP.NewPage();
                  LODOP.PREVIEW();
                  //   this.getYsdNo1();
                  //   this.getYsdNo();
                }
            }
          })
          return Promise.resolve("printOver")
        }
      });
    },
    getYsdNo(){
      getYsdNo(this.form).then(response => {
          this.ysd=response.data.deliveryCode;
          this.niackName=response.data.createBy
      });
    },
    getYsdNo1(){
      getYsdNo1(this.form).then(response => {
      });
    },
    //获取当前时间
    getNowTime() {
      var date = new Date();
      //年 getFullYear()：四位数字返回年份
      var year = date.getFullYear();  //getFullYear()代替getYear()
      //月 getMonth()：0 ~ 11
      var month = date.getMonth() + 1;
      //日 getDate()：(1 ~ 31)
      var day = date.getDate();
      //时 getHours()：(0 ~ 23)
      var hour = date.getHours();
      //分 getMinutes()： (0 ~ 59)
      var minute = date.getMinutes();
      //秒 getSeconds()：(0 ~ 59)
      var second = date.getSeconds();

      this.time = year + '-' + this.addZero(month) + '-' + this.addZero(day) ;
      return this.time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    },






    /**
     * 释放冲突单据号
     * @param releaseBusiBillCode 要释放的单据号
     */
    releaseClash(releaseBusiBillCode) {
      //验证单据冲突
      let releaseCode = releaseBusiBillCode==null?this.currBusiBillCode:releaseBusiBillCode;
      if(releaseCode===null || releaseCode==='' || releaseCode===undefined || this.clashedBusiBillCode === releaseCode){
        return ;
      }
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode: releaseCode
      }
      releaseClash(verifyClashParams).then(response => {
      })
    },

    /**
     * 验证冲突单据号
     * @param busiBillCode  要验证的单据号
     * @returns {Promise<boolean>}
     */
    async verifyClashMth(busiBillCode){
      let verifyFlag = false
      if(busiBillCode===null || busiBillCode==='' || busiBillCode===undefined){
        return verifyFlag;
      }
      //验证单据冲突
      this.currBusiBillCode = busiBillCode
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode : busiBillCode
      }
      await verifyClash(verifyClashParams).then(response => {
        verifyFlag = true
        this.clashedBusiBillCode = '';
      }).catch(error => {
        verifyFlag = false
        this.clashedBusiBillCode = busiBillCode;
      });
      return verifyFlag
    }



  }
};
</script>
