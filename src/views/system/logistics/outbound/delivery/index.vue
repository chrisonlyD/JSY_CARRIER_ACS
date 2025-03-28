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
      <el-form-item label="状态" prop="billStatus">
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
          icon="el-icon-plus"
          size="mini"
          @click="handleAddBatch"
          :disabled="multiple"
          v-hasPermi="['outbound:delivery:add']"
        >合并生成送货单</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
        type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled
          v-hasPermi="['outbound:delivery:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="deliveryList" @selection-change="handleSelectionChange"  :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center"    :reserve-selection="true" fixed="left"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="送货单NO" align="center" prop="deliveryCode" min-width="150px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.deliveryCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="拣货单NO" align="center" prop="pickupCode" min-width="150px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleAddOne(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.pickupCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="订单NO" align="center" prop="saleOrderCode" min-width="150px"/>
      <el-table-column label="SRM订单号" align="center" prop="srmEsPoNumber" min-width="150px"/>
      <el-table-column label="送货单位" align="center" prop="deliveryCustomerCode" min-width="150px"/>
      <el-table-column label="收货单位" align="center" prop="receiveCustomerCode" min-width="150px"/>
      <el-table-column label="送货日期" align="center" prop="deliveryTime" min-width="120px">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.deliveryTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="billStatus" min-width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.delivery_status" :value="scope.row.billStatus" />
        </template>
        </el-table-column>
      <el-table-column label="制单人" align="center" prop="createBy" min-width="80px"/>
      <el-table-column label="制单时间" align="center" prop="createTime" width="150px">
<!--        <template slot-scope="scope">-->
<!--          <span>{{ parseTime(scope.row.createTime,'{y}-{m}-{d}') }}</span>-->
<!--        </template>-->
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
<!-- 添加或修改生成送货单对话框 -->
<el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :disabled="multiple1" key="abb" :loading="btnLoading">生成送货单</el-button>
          <el-button type="primary" icon="el-icon-printer" size="mini" @click="submitForm1"  v-if="!addFlag">打印</el-button>
          <!-- <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button> -->
          <el-button  type="primary" icon="el-icon-minus" size="mini" @click="handleSplit " v-if="addFlag1" :disabled="multiple1" key="aa">拆分拣货单</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open = false">关闭</el-button>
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
        <!-- <el-row :gutter="20">

          <el-col :span="12">
              <el-form-item label="配送路径" prop="transportPath" label-width="120px">
            <el-input v-model="form.transportPath" placeholder="请输入配送路径" style="width:240px" :disabled="disabledFalg"/>
          </el-form-item>
              </el-col>
        </el-row> -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材成品NO" prop="packingMaterialFinishedCode" label-width="120px">
              <el-input v-model="form.packingMaterialFinishedCode" disabled style="display:none;width:100%" placeholder=""/>
              <el-input v-model="form.packingMaterialFinishedCodeAndName"   disabled style="width:100%" placeholder=""/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode" disabled style="display:none;width:100%" placeholder=""/>
              <el-input v-model="form.packingMaterialAssemblyCodeAndName"   disabled style="width:100%" placeholder=""/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
           <el-col :span="12">
            <el-form-item label="SRM订单号" prop="srmEsPoNumber" label-width="120px">
              <el-input v-model="form.srmEsPoNumber"  placeholder="请输入内容" resize="none" style="width:100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="billDesc" label-width="120px">
              <el-input v-model="form.billDesc" placeholder="请输入内容" resize="none" style="width:100%" :disabled="disabledFalg"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="form.deliveryList1" v-loading="loadingDetail" height="300" >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"  min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="送货数量" align="center" key="deliveryNum" prop="deliveryNum" :show-overflow-tooltip="true" min-width="100"  />
          <el-table-column label="订单NO" align="center" key="saleOrderCode" prop="saleOrderCode" :show-overflow-tooltip="true" min-width="150px"/>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 打印样式style="display:none" -->
<div id="printDiv" style="display:none">
  <table id="printTable" width="750px" height="100px" align="center" style="border-collapse:collapse;" >
    <thead>
      <tr  height="35px">
        <th align="center" valign="middle" colspan="5" style="border:1px solid black;" >
          江苏共缘供应链有限公司送货单
        </th>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="20%" align="center" vertical-align="middle" rowspan="4" style="border:1px solid black;position: relative;" ><img :src="logo" style="position: absolute;top:21px;left:0px;width:100%;height:auto;" /></td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">送货单号： {{ form.deliveryCode }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">收货单位： {{this.Remark}}</td>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">送货单位： {{ form.deliveryCustomerCode }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">送货日期： {{ form.deliveryTime }}</td>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">包材成品： {{ form.packingMaterialFinishedCodeAndName }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">包材组件： {{ form.packingMaterialAssemblyCodeAndName }}</td>
      </tr>
      <tr align="center" valign="middle" height="25px">
         <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">SRM订单号： {{ form.srmEsPoNumber }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">描述： {{ form.billDesc }}</td>
      </tr>

      <tr align="center"  height="25px" valign="middle">
        <th  width="40%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2">物料名称</th>
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">物料编码</th>
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">送货数量</th>
        <th  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">销售订单号</th>
        <!-- <th  width="20%" align="center" style="padding-left:10px;border:1px solid black;">拣货库位</th> -->
      </tr>
  </thead>
  <tbody >
    <tr align="center"  height="25px" valign="middle" v-for="item in this.form.deliveryList1">
      <td  width="40%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2">{{item.materialName}}</td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.materialCode}}</td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.deliveryNum}}</td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.saleOrderCode}}</td>
    </tr>
    <tr v-if="form.deliveryList1.length % printRowNum != 0" align="center"  height="25px" valign="middle" v-for="indx of (printRowNum - this.form.deliveryList1.length % printRowNum)">
      <td  width="40%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2"></td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
    </tr>
  </tbody>
  <tfoot>
    <tr align="center" valign="middle" height="25px">
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"></th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"></th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"></th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;" tdata="SubSum" format="#####.##">合计数量： ######</th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"></th>
    </tr>
    <tr align="center" valign="middle" height="25px">
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;" >制单人： {{this.niackName}}</th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;">送货人：</th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"  colspan="2">物流公司: </th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;">客户签收: </th>
    </tr>
    <tr align="center" valign="middle" height="25px">
      <th width="100%" colspan="5" style="text-align:center;height:auto;border:1px solid black;font-size: 12px;" tindex="1">第<font tdata="PageNO"  color="blue">##</font>页/共<font tdata="PageCount"  color="blue">##</font>页</th>
    </tr>
    </tfoot>
  </table>
</div>
<!-- 拆分拣货单 -->
    <!-- 拆分拣货单 -->
    <el-dialog center :title="title1" :visible.sync="open1" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel1" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-plus" size="mini" @click="submitFormSplit" :loading="splitBtnLoading" >确定拆分</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel1">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form1" :model="form1" :rules="rules1" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="拣货单NO" prop="pickupCode" label-width="120px">
              <el-input v-model="form1.pickupCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" label-width="120px">
              <el-input v-model="form1.customerCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单类型" prop="orderType" label-width="120px">
              <el-select style="width:100%" v-model="form1.orderType" placeholder="请选择销售订单类型" clearable disabled>
                <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拣货时间" prop="pickupTime" label-width="120px">
              <el-date-picker clearable disabled v-model="form1.pickupTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择到货时间" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <el-table border :data="form1.saleList" :loading="loadingDetail1"
         >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="拣货数量" align="center" key="pickupNum" prop="pickupNum" :show-overflow-tooltip="true" min-width="80px">
          </el-table-column>
          <el-table-column label="拆分数量" align="center" key="splitNum" prop="splitNum" :show-overflow-tooltip="true" min-width="100px">
          <template slot-scope="scope">
            <el-input v-model="scope.row.splitNum"  maxlength="10" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
              placeholder="请输入整数" required />
          </template>
        </el-table-column>
          <el-table-column label="推荐库位" align="center" key="recommendStorageLocation" prop="recommendStorageLocation" min-width="140px"
            :show-overflow-tooltip="true">
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import logoImg from '@/assets/logo/logo.png'
import { listDelivery, getDeliveryCode,getDeliveryTable,addDelivery,getDelivery,deliveryEchoCreator,submitFormSplit} from "@/api/system/logistics/outbound/delivery";
import { getLodop } from '@/api/system/LodopFuncs'
import {getpickupCode } from "@/api/system/sale/pickup";
import QRCode from 'qrcodejs2'
import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";
export default {
  name: "Delivery",
  dicts: ['delivery_status','sale_order_type'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_delivery',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      addFlag1:false,
      pickupCode:null,
      //打印行数
      printRowNum: 10,
      Remark:null,
      niackName:null,
      logo: logoImg,
      disabledFalg:false,
      pickupsCodes:[],
      pickupManList:[],
      deliveryDizhi:[],
      addFlag: false,
      showFlag: false,
      dateRange: [],
      // 遮罩层
      loading: true,
      loadingDetail:true,
      loadingDetail1:true,
      btnLoading: false,
      splitSureLoading:false,
      splitBtnLoading:false,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple1: true,
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 生成送货单表格数据
      deliveryList: [],
      // 弹出层标题
      title: "",
      title1: "",
      // 是否显示弹出层
      open: false,
      open1: false,
      //新增表格参数
      queryParams1:{},
      // 查询参数

      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        deliveryCode: null,
        deliveryCustomerCode:null,
        billStatus:null,
      },
      // 表单参数
      form: {
        deliveryList1:[],
      },
      form1:{},
      // 表单校验
      rules: {
        // pickupMan: [
        //   { required: true, message: "请选择运输车辆", trigger: "blur" }
        // ],
        // transportPath: [
        //   { required: true, message: "请填写配送路径", trigger: "blur" }
        // ],
        deliveryTime: [
          { required: true, message: "送货时间不能为空", trigger: "blur" }
        ],
      },
      rules1: {

      }
    };
  },
  created() {
    this.getList();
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
      listDelivery(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        for(let i=0; i<response.rows.length;i++){
            response.rows[i].receiveCustomerCode="("+response.rows[i].receiveCustomerCode+")"+response.rows[i].customerName
        }
        this.deliveryList = response.rows;
        this.total = response.total;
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
      this.pickupsCodes=[];
      this.queryParams1.pickupsCodes=[];
      this.disabledFalg=false;
      this.addFlag1=false;
    },

     // 表单重置
     reset1() {
      this.form1 = {
        id: null,
        saleOrderCode: null,
        customerCode: null,
        pickupTime: null,
        pickupCode: null,
        billStatus: "0",
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        multipleSelection2: [],
        saleList: [],
        packingMaterialAssemblyCode:null

      };
      this.resetForm("form1");
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        deliveryCode: null,
        pickupCode: null,
        saleOrderCode: null,
        deliveryCustomerCode: null,
        receiveCustomerCode: null,
        deliveryTime: null,
        pickupMan: null,
        transportPath: null,
        billStatus: "0",
        billDesc: null,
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
      };
      this.resetForm("form");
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
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.deliveryDizhi=selection
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 合并生成送货单按钮操作 - 批量处理 */
    async handleAddBatch() {
      this.multiple1=false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      for(let i=0;i<this.deliveryDizhi.length;i++){
        if(this.deliveryDizhi[i].deliveryCode!==""&&this.deliveryDizhi[i].deliveryCode!=null ){
          this.$modal.msgError("操作失败,选中的拣货单已经生成送货单");
          return;
        }
        for(let j=0;j<this.deliveryDizhi.length;j++){
          if(this.deliveryDizhi[i].deliveryCustomerCode !== this.deliveryDizhi[j].deliveryCustomerCode
          ||this.deliveryDizhi[i].receiveCustomerCode !== this.deliveryDizhi[j].receiveCustomerCode ){
            this.$modal.msgError("操作失败,拣货单送货单位或到货单位不一致");
            return;
          }
        }
        this.form.deliveryCustomerCode=this.deliveryDizhi[i].deliveryCustomerCode;
        this.form.receiveCustomerCode=this.deliveryDizhi[i].receiveCustomerCode;
        if(this.deliveryDizhi[i].packingMaterialFinishedCode !== null){
          this.form.packingMaterialFinishedCode = this.deliveryDizhi[i].packingMaterialFinishedCode;
          this.form.packingMaterialFinishedCodeAndName = "(" + this.deliveryDizhi[i].packingMaterialFinishedCode + ")" + this.deliveryDizhi[i].tbPackingMaterialFinishedName;
        }
        if(this.deliveryDizhi[i].packingMaterialAssemblyCode !== null){
          this.form.packingMaterialAssemblyCode = this.deliveryDizhi[i].packingMaterialAssemblyCode;
          this.form.packingMaterialAssemblyCodeAndName = "(" + this.deliveryDizhi[i].packingMaterialAssemblyCode + ")" + this.deliveryDizhi[i].packingMaterialAssemblyName;
        }
       this.pickupsCodes.push(this.deliveryDizhi[i].pickupCode);
      }

      for(let i=0;i<this.deliveryDizhi.length;i++) {
        let curRow = this.deliveryDizhi[i];
        //////////////释放上一个单据 Start//////////////////
        this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(curRow.pickupCode);
        if(!verifyFlag){
          //禁止选择
          this.currBusiBillCode = null;
          return false;
        }
      }
      //////////////释放上一个单据 End//////////////////

      this.open = true;
      this.handdeliveryCode();
      this.loadingDetail=true,
      this.handdeliveryTable();
      this.loadingDetail=false,

      this.title = "生成送货单";
    },
    /** 点击拣货单-单体 */
    async handleAddOne(row) {
      //////////////释放上一个单据 Start//////////////////
      this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.pickupCode);
      //
      if(!verifyFlag){
        //清空表格数据
        this.form.saleList = []
        //禁止选择
        this.currBusiBillCode = null;
        this.form.refTableCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      this.addFlag1=true;
      this.pickupCode=row.pickupCode;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.form.deliveryCustomerCode=row.deliveryCustomerCode;
      this.form.receiveCustomerCode=row.receiveCustomerCode;
      if(row.packingMaterialFinishedCode !== null){
        this.form.packingMaterialFinishedCode = row.packingMaterialFinishedCode;
        this.form.packingMaterialFinishedCodeAndName = "(" + row.packingMaterialFinishedCode + ")" + row.tbPackingMaterialFinishedName;
      }
      if(row.packingMaterialAssemblyCode !== null){
        this.form.packingMaterialAssemblyCode = row.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = "(" + row.packingMaterialAssemblyCode + ")" + row.packingMaterialAssemblyName;
      }
      this.form.srmEsPoNumber = row.srmEsPoNumber;
      this.pickupsCodes.push(row.pickupCode);
      this.open = true;
      this.handdeliveryCode();
      this.loadingDetail=true,
      this.handdeliveryTable();
      this.loadingDetail=false,
      this.title = "生成送货单";
      if(row.deliveryCode===""||row.deliveryCode==null){
        this.multiple1=false;
      }else{
        this.multiple1=true;
      }
    },

     //回显送货单NO和运输车辆
     handdeliveryCode(){
       this.form.deliveryCode = '自动生成';
        // getDeliveryCode().then(response => {
        //   this.form.deliveryCode = response.data.deliveryCode;
        // });
     },

     //回显表格中的数据
     handdeliveryTable(){
     this.queryParams1.pickupsCodes= this.pickupsCodes+'';
      getDeliveryTable(this.queryParams1).then(response => {
        this.form.deliveryList1 = response.data;
      });
     },

    /** 点击送货单 */
    handleUpdate(row) {
      this.disabledFalg=true;
      this.addFlag = false;
      this.reset();
      const id = row.id || this.ids
      getDelivery(id).then(response => {
        this.loadingDetail=true;
        this.form = response.data;
        this.form.deliveryList1=response.data.tbDeliveryDetailPos;
        // this.form.pickupMan="("+response.data.pickupMan+")"+response.data.tbTrucks[0].truckBrand+response.data.tbTrucks[0].truckSize;
        this.form.receiveCustomerCode="("+response.data.receiveCustomerCode+")"+response.data.customerName;
        this.form.srmEsPoNumber = response.data.srmEsPoNumber;
        if(row.packingMaterialFinishedCode !== null){
          this.form.packingMaterialFinishedCode = row.packingMaterialFinishedCode;
          this.form.packingMaterialFinishedCodeAndName = "(" + row.packingMaterialFinishedCode + ")" + row.tbPackingMaterialFinishedName;
        }
        if(row.packingMaterialAssemblyCode !== null){
          this.form.packingMaterialAssemblyCode = row.packingMaterialAssemblyCode;
          this.form.packingMaterialAssemblyCodeAndName = "(" + row.packingMaterialAssemblyCode + ")" + row.packingMaterialAssemblyName;
        }
        this.open = true;
        this.title = "送货单详情";
        this.loadingDetail=false;
        this.EchoCreator();
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let index = null;
          for (var i = 0; i < this.form.receiveCustomerCode.length; i++) {
            if (this.form.receiveCustomerCode[i] == ')') {
              index = i;
            }
          }
          this.btnLoading = true;
          this.form.receiveCustomerCode = this.form.receiveCustomerCode.slice(1, index);
          this.form.pickupsCodes= this.pickupsCodes
          addDelivery(this.form).then(response => {
            this.$modal.msgSuccess("操作成功");
            this.open = false;
            this.addFlag1=false;
            this.btnLoading = false;
            this.getList();
          }).catch(e=>{
            this.btnLoading = false;
          });
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认').then(function() {
        return delDelivery(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/delivery/export', {
        ...this.queryParams
      }, `delivery_${new Date().getTime()}.xlsx`)
    },
    /** 打印标签 */
    submitForm1() {
          this.$refs["form"].validate(valid => {

            if (valid) {
                this.$refs["form"].validate(valid => {
                if (valid) {
                 // this.creatQrCode()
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
                  let perPageHeight = this.printRowNum*30;
                  LODOP.ADD_PRINT_TABLE(20, 5, 500, perPageHeight, strFormHtml)    //设置打印内容
                  LODOP.SET_PREVIEW_WINDOW(2, 0, 0, 1400, 800, '')  //设置预览窗口模式和大小
                  LODOP.NewPage();
                  LODOP.PREVIEW();


              }
            }
             })
         return Promise.resolve("printOver")

            }
          });
    },




    EchoCreator(){
      let index = null;
          for (var i = 0; i < this.form.receiveCustomerCode.length; i++) {
            if (this.form.receiveCustomerCode[i] == ')') {
              index = i;
            }
          }
          this.queryParams.receiveCustomerCode = this.form.receiveCustomerCode.slice(1, index)

      deliveryEchoCreator(this.queryParams).then(response => {
        this.Remark=response.data.remark;
        this.niackName=response.data.createBy;
            });

          },
          //拆分拣货单
          handleSplit(){
            this.reset1();
            this.open1 = true;
            this.title1 = "拣货单详情";
            getpickupCode(this.pickupCode).then(response => {
            this.form1 = response.data;
             this.form1.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
             this.loadingDetail1 = true;
           let b =[];
            for(let a=0;a<response.data.tbPickupDetail.length;a++){
              if(response.data.tbPickupDetail[a].pickupNum!=0&&response.data.tbPickupDetail[a].pickupNum!=''&&response.data.tbPickupDetail[a].pickupNum!=null){
                 b.push(response.data.tbPickupDetail[a])
         }
        }
        this.form1.saleList = b;
         b=[];
        this.loadingDetail1 = false;
      });
          },
              // 取消按钮
    cancel1() {

      this.open1 = false;
      this.reset1();

    },

        /** 确认拆分按钮 */
    submitFormSplit() {
      // 拆分数量校验
      for(let i=0; i<this.form1.saleList.length; i++){
        if(this.form1.saleList[i].splitNum===null ||this.form1.saleList[i].splitNum===''){
          this.$modal.msgError("操作失败，拆分数量必须正确填写");
          return;
        }
        if(this.form1.saleList[i].splitNum >= this.form1.saleList[i].pickupNum){
          this.$modal.msgError("操作失败，拆分数量必须小于拣货数量");
          return;
        }
      }
      this.$modal.confirm('是否确认', {
       confirmButtonText: '确定',
         cancelButtonText: '取消',
        type: 'warning'
         }).then(() => {
          let index = null;
          for (var a = 0; a < this.form1.customerCode.length; a++) {
            if (this.form1.customerCode[a] == ')') {
              index = a;
            }
          }
        this.splitBtnLoading = true;
        this.form1.customerCode = this.form1.customerCode.slice(1, index);
        submitFormSplit(this.form1).then(response => {
          this.getList();
          this.open1=false;
          this.open = false;
          this.splitBtnLoading = false;
          this.$modal.msgSuccess("拆分成功");
        }).catch(e=>{
          this.splitBtnLoading = false;
        });
      }).catch(() => {
      });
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
