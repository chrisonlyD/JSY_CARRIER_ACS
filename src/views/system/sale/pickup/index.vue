<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="拣货单状态" prop="status" label-width="80px">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
          <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="销售订单类型" prop="orderType" label-width="100px">
        <el-select v-model="queryParams.orderType" placeholder="订单类型" clearable style="width: 120px">
          <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="订单级别" prop="orderLevel" label-width="60px">
        <el-select v-model="queryParams.orderLevel" placeholder="订单级别" clearable style="width: 100px" @keyup.enter.native="handleQuery">
          <el-option v-for="dict in dict.type.sale_order_level" :key="dict.value" :label="dict.label"
                     :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="销售订单NO" prop="saleOrderCode" label-width="100px">
        <el-input v-model="queryParams.saleOrderCode" placeholder="请输入销售订单NO" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 210px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled
          v-hasPermi="['sale:pickup:export']">导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->

    <el-table v-loading="loading" :data="pickupList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="订单类型" align="center" prop="orderType" width="130">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_type" :value="scope.row.orderType" />
        </template>
      </el-table-column>
      <el-table-column label="销售订单号" align="center" prop="saleOrderCode" width="180">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleAdd(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.saleOrderCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="拣货单号" align="center" prop="pickupCode" width="180">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.pickupCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="客户NO " align="center" prop="customerCode"  min-width="150px">
        <template slot-scope="scope">
          ({{scope.row.customerCode}}){{scope.row.tbCustomer.customerName}}
        </template>
      </el-table-column>
      <!-- <el-table-column label="客户名称 " align="center" prop="tbCustomer.customerName" /> -->
      <el-table-column label="SRM订单号 " align="center" prop="srmEsPoNumber" width="150" />
      <el-table-column label="包材成品 " align="center" prop="packingMaterialFinishedName" width="150" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.tbPackingFinished==null?'':'('+scope.row.tbPackingFinished.packingMaterialFinishedCode+')'+scope.row.tbPackingFinished.tbPackingMaterialFinishedName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="包材组件 " align="center" prop="packingMaterialAssemblyName" width="150" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.tbPackingAssembly==null?'':'('+scope.row.tbPackingAssembly.packingMaterialAssemblyCode+')'+scope.row.tbPackingAssembly.packingMaterialAssemblyName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单级别" align="center" prop="orderLevel" width="80">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_level" :value="scope.row.orderLevel" />
        </template>
      </el-table-column>
      <el-table-column label="拣货时间" align="center" prop="pickupTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.pickupTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="拣货状态" align="center" prop="billStatus">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_pickup_status" :value="scope.row.billStatus" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc" />
      <el-table-column label="制单人" align="center" prop="createBy" width="180" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>

    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="70%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm"
            :disabled="multiple1" key="jhd" :loading ="disOrde">生成拣货单</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
            @click="handleDelete();releaseClash()">删除</el-button>
          <el-button type="primary" icon="el-icon-printer" size="mini"  @click="submitForm1" v-if="showFlag">打印</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open=false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单NO" prop="saleOrderCode" label-width="120px" v-if="addFlag">
              <el-input v-model="form.saleOrderCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拣货单NO" prop="pickupCode" label-width="120px" v-if="showFlag">
              <el-input v-model="form.pickupCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单类型" prop="orderType" label-width="120px">
              <el-select style="width:100%" v-model="form.orderType" placeholder="请选择销售订单类型" clearable disabled>
                <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拣货时间" prop="pickupTime" label-width="120px">
              <el-date-picker clearable v-model="form.pickupTime" type="date" value-format="yyyy-MM-dd"  :disabled="multiple1"
                placeholder="请选择到货时间" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材成品NO" prop="packingMaterialFinishedCode" label-width="120px">
              <!-- <el-input v-model="form.packingMaterialFinishedCode"   disabled style="width:100%" placeholder=""/> -->
              <el-input v-model="form.packingMaterialFinishedCodeAndName"   disabled style="width:100%" placeholder=""/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <!-- <el-input v-model="form.packingMaterialAssemblyCode"   disabled style="width:100%" placeholder=""/> -->
              <el-input v-model="form.packingMaterialAssemblyCodeAndName"   disabled style="width:100%" placeholder=""/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SRM订单号" prop="srmEsPoNumber" label-width="120px">
              <el-input v-model="form.srmEsPoNumber" disabled style="width:100%" placeholder="SRM订单号"/>
              <el-input v-model="form.createBy" disabled style="width:100%;display:none;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="billDesc" label-width="120px" >
              <el-input v-model="form.billDesc" type="text" placeholder="请输入内容" resize="none" style="width:100%"   :disabled="multiple1"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-table border :data="form.saleList" v-loading="loadingDetail" height="300" @selection-change="handMaterial2"
          :key="tableKey">
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存总数量" align="center" key="totalQuantity" prop="totalQuantity" :show-overflow-tooltip="true" min-width="100px">
          </el-table-column>
          <el-table-column label="订单数量" align="center" key="orderNum" prop="orderNum" :show-overflow-tooltip="true" min-width="80px">
          </el-table-column>
          <el-table-column label="已拣数量" align="center" key="pickNum" prop="pickNum" :show-overflow-tooltip="true"   min-width="80px"
            v-if="addFlag">
          </el-table-column>
          <el-table-column label="本次拣货" align="center" key="pickupNum" prop="pickupNum" :show-overflow-tooltip="true"  min-width="80px"
            v-if="xiuFlag">
            <template slot-scope="scope">
              <el-input v-model="scope.row.pickupNum" type="text" size="small" maxlength="10" oninput="value=value.replace(/[^\d]/g,'')"
                placeholder="请输入整数" required />
            </template>
          </el-table-column>
          <el-table-column label="推荐库位" align="center" key="recommendStorageLocation" prop="recommendStorageLocation" min-width="100px"
            :show-overflow-tooltip="true" v-if="showFlag">
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
<!-- 打印样式style="display:none" -->
<div id="printDiv" style="display:none">
  <table id="printTable" width="750px" height="100px" align="center" style="border-collapse:collapse; " >
    <thead>
      <tr  height="35px">
        <th align="center" valign="middle" colspan="5" style="border:1px solid black;" >
          江苏共缘供应链有限公司拣货单
        </th>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="20%" align="center" vertical-align="middle" rowspan="4" style="border:1px solid black;position: relative;" ><img :src="logo" style="position: absolute;top:21px;left:0px;width:100%;height:auto;" /></td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">拣货单号： {{ form.pickupCode }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">客户名称： {{this.Remark}}</td>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">销售订单： {{ form.saleOrderCode }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">拣货时间： {{ form.pickupTime }}</td>
      </tr>
      <tr align="center" valign="middle" height="25px">
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">包材成品： {{ form.packingMaterialFinishedCodeAndName }}</td>
        <td width="40%" align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">包材组件： {{ form.packingMaterialAssemblyCodeAndName }}</td>
      </tr>
      <tr height="25px">
        <td align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">SRM订单号： {{ form.srmEsPoNumber }}</td>
        <td align="left" colspan="2" style="padding-left:10px;border:1px solid black;font-size: 12px;">描述： {{ form.billDesc }}</td>
      </tr>
      <tr align="center"  height="25px" valign="middle">
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">物料编码</th>
        <th  width="40%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2">物料名称</th>
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">拣货数量</th>
        <th  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">推荐库位</th>
        <!-- <th  width="20%" align="center" style="padding-left:10px;border:1px solid black;">拣货库位</th> -->
      </tr>
  </thead>
  <tbody >
    <tr align="center" height="25px" valign="middle" v-for="item in this.form.saleList">
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.materialCode}}</td>
      <td  width="40%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2">{{item.materialName}}</td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.pickupNum}}</td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.recommendStorageLocation}}</td>
    </tr>
    <tr v-if="form.saleList.length % printRowNum != 0" align="center"  height="25px" valign="middle" v-for="indx of (printRowNum - this.form.saleList.length % printRowNum)">
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td  width="40%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2"></td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td  width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
    </tr>
  </tbody>
  <tfoot>
    <tr align="center" valign="middle" height="25px">
      <th width="40%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;" colspan="2">制单人： {{this.niackName}}</th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;"></th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;" tdata="SubSum" format="#####.##">合计数量： ######</th>
      <th width="20%" align="left" style="padding-left:10px;border:1px solid black;font-size: 12px;">拣货人：</th>
    </tr>
    <tr align="center" valign="middle" height="25px">
      <th width="100%" colspan="5" style="text-align:center;height:auto;border:1px solid black;font-size: 12px;" tindex="1">第<font tdata="PageNO"  color="blue">##</font>页/共<font tdata="PageCount"  color="blue">##</font>页</th>
    </tr>
    </tfoot>
  </table>

</div>
  </div>
</template>

<script>
import logoImg from '@/assets/logo/logo.png'
import { listpickup, getpickupName, getOrder, getpickNum1, addpickup, getpickup, delPickup,EchoCreator } from "@/api/system/sale/pickup";
import { getLodop } from '@/api/system/LodopFuncs'
import QRCode from 'qrcodejs2'
import {releaseClash, verifyClash} from "../../../../api/system/utils/utilsController";
export default {
  name: "Pickup",
  dicts: ['sys_normal_disable', 'sales_approval_status', 'sale_order_type', 'sale_order_level', 'tb_pickup_status'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_sale_pickup',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      printRowNum: 10,
      Remark:null,
      niackName:null,
      logo: logoImg,
      xiuFlag: true,
      tableKey: 0,
      billStatus: null,
      currentDataId: null,
      addFlag: false,
      showFlag: false,
      dateRange: [],
      disOrde: false,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩
      loadingDetail: true,
      materialList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      multiple1: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      // 物料需求单对象表格数据
      pickupList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        orderType: null,
        orderLevel: null,
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        status: null,
        customerCode:null
      },
      //模糊查询创建了拣货单还是没有创建拣货单
      options: [{
        value: '0',
        label: '已建拣货单'
      }, {
        value: '1',
        label: '未建拣货单'
      }],
      // 表单参数
      form: {
        saleList:[],
        multipleSelection: [],
        saleOrderCode: null,
        srmEsPoNumber: null,
      },
      // 表单校验
      rules: {
        customerCode: [
          { required: true, message: "企业不能为空", trigger: "blur" }
        ],
        pickupTime: [
          { required: true, message: "时间不能为空", trigger: "blur" }
        ],
        orderType: [
          { required: true, message: "请选择销售订单类型", trigger: "blur" }
        ],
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
    /** 查询物料需求单对象列表 */
    getList() {
      this.loading = true;
      listpickup(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.pickupList = response.rows;
        this.total = response.total;
        this.loading = false;

      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.multiple1 = true;
      //释放单据号
      this.releaseClash();
    },

    // 表单重置
    reset() {
      this.form = {
        id: null,
        saleOrderCode: null,
        customerCode: null,
        pickupTime: null,
        pickupCode: null,
        billStatus: "0",
        billDesc: null,
        srmEsPoNumber: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        multipleSelection2: [],
        saleList: []

      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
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
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 点击订单号 */
    async handleAdd(row) {
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.saleOrderCode);
      //
      if(!verifyFlag){
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      this.addFlag = true;
      this.showFlag = false;

      this.reset();
      this.form.saleOrderCode = row.saleOrderCode;
      this.form.srmEsPoNumber = row.srmEsPoNumber;
      this.form.customerCode = "(" + row.customerCode + ")" + row.tbCustomer.customerName;
      if(row.tbPackingFinished==null){
          this.form.packingMaterialFinishedCode = row.packingMaterialFinishedCode;
          this.form.packingMaterialFinishedCodeAndName = row.packingMaterialFinishedCode;
      }else{
        this.form.packingMaterialFinishedCode = row.tbPackingFinished.packingMaterialFinishedCode;
        this.form.packingMaterialFinishedCodeAndName = "(" + row.tbPackingFinished.packingMaterialFinishedCode + ")" + row.tbPackingFinished.tbPackingMaterialFinishedName;
      }
      if(row.tbPackingAssembly==null){
        this.form.packingMaterialAssemblyCode = row.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = row.packingMaterialAssemblyCode;
      }else{
        this.form.packingMaterialAssemblyCode = row.tbPackingAssembly.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = "(" + row.tbPackingAssembly.packingMaterialAssemblyCode + ")" + row.tbPackingAssembly.packingMaterialAssemblyName;
      }
      this.form.orderType = row.orderType;
      this.open = true;
      this.title = "生成拣货单";
      //  回显制单人
      getpickupName().then(response => {
        this.form.createBy = response.data.createBy;
      });
      this.loadingDetail = true;

      //  回显订单详情
      getOrder(this.form.saleOrderCode).then(response => {
        this.form.saleList = response.data;
        for (let i = 0; i < this.form.saleList.length; i++) {
          this.form.saleList[i].orderNum = this.form.saleList[i].saleNum;
          this.$set(this.form.saleList[i], 'pickupNum', 0)
        }
        this.geiPickNum();
        this.loadingDetail = false;

      });

    },
    geiPickNum() {
      this.xiuFlag = true;

      // 回显已拣数量
      getpickNum1(this.form.saleOrderCode).then(response => {
        let c = 0;
        for (let i = 0; i < this.form.saleList.length; i++) {
          if (response.data.length == 0) {
            this.form.saleList[i].pickNum = 0;
          }
          for (let j = 0; j < response.data.length; j++) {
            if (response.data[j] == null) {
              this.form.saleList[i].pickNum = 0;
            } else if (this.form.saleList[i].materialCode == response.data[j].materialCode) {
              if (response.data[j].pickupNum == null) {
                response.data[j].pickupNum = 0;
              }
              this.form.saleList[i].pickNum = response.data[j].pickupNum;
            }
          }
          this.form.saleList[i].pickupNum = this.form.saleList[i].orderNum - this.form.saleList[i].pickNum;
          c = this.form.saleList[i].pickupNum + c

        }
        this.tableKey = Math.random();
        this.multiple1 = false;
        if (c == 0) {
          this.multiple1 = true;
          this.xiuFlag = false;
        }

      });

    },
    /** 点击拣货单号 */
    handleUpdate(row) {
      this.xiuFlag = true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      this.open = true;
      this.title = "拣货单详情";
      const id = row.id || this.ids
      this.currentDataId = id;
      this.billStatus = row.billStatus;
      getpickup(id).then(response => {
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
      if(row.tbPackingFinished==null){
          this.form.packingMaterialFinishedCode = row.packingMaterialFinishedCode;
          this.form.packingMaterialFinishedCodeAndName = row.packingMaterialFinishedCode;
      }else{
        this.form.packingMaterialFinishedCode = row.tbPackingFinished.packingMaterialFinishedCode;
        this.form.packingMaterialFinishedCodeAndName = "(" + row.tbPackingFinished.packingMaterialFinishedCode + ")" + row.tbPackingFinished.tbPackingMaterialFinishedName;
      }
      if(row.tbPackingAssembly==null){
        this.form.packingMaterialAssemblyCode = row.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = row.packingMaterialAssemblyCode;
      }else{
        this.form.packingMaterialAssemblyCode = row.tbPackingAssembly.packingMaterialAssemblyCode;
        this.form.packingMaterialAssemblyCodeAndName = "(" + row.tbPackingAssembly.packingMaterialAssemblyCode + ")" + row.tbPackingAssembly.packingMaterialAssemblyName;
      }
        this.loadingDetail = true;
        let b =[];
        for(let a=0;a<response.data.tbPickupDetail.length;a++){
         if(response.data.tbPickupDetail[a].pickupNum!=0&&response.data.tbPickupDetail[a].pickupNum!=''&&response.data.tbPickupDetail[a].pickupNum!=null){
            b.push(response.data.tbPickupDetail[a])
         }
        }
        this.form.saleList = b;
         b=[];
        this.loadingDetail = false;
        this.EchoCreator();
      });
    },

    //新增页面表格数据多选框内容
    handMaterial2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },

    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.form.saleList.length == 0) {
        this.$modal.msgError("不能没有物料数据");
        return false;
      } else {
        for (var i = 0; i < this.form.saleList.length; i++) {
          if (this.form.saleList[i].pickupNum > this.form.saleList[i].orderNum - this.form.saleList[i].pickNum || this.form.saleList[i].pickupNum > this.form.saleList[i].totalQuantity) {
            this.$modal.msgError("操作失败，合计拣货数量超量");
            return false;
          }
        }
      }
      let index = null;
      for (var i = 0; i < this.form.customerCode.length; i++) {
        if (this.form.customerCode[i] == ')') {
          index = i;
        }
      }
      this.form.customerCode = this.form.customerCode.slice(1, index);
      return true;
    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            }
            updateDemand(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          } else {
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            }
            addpickup(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
              this.open = false;
            });
          }
          // this.releaseClash();
        }else{
          this.disOrde = false;
        }
      });
    },
    // validateTableData3(){
    //   if(!this.form.customerCode) {
    //     this.$modal.msgError("请选择企业");
    //     return false;
    //   }else if(!this.form.pickupTime) {
    //     this.$modal.msgError("请输入时间");
    //     return false;
    //   }else if(!this.form.orderType) {
    //     this.$modal.msgError("请选择销售订单类型");
    //     return false;
    //   }
    // },

    /** 删除按钮操作 */
    handleDelete(row) {
      if (this.billStatus == 0) {
        const ids = [this.currentDataId];
        this.$modal.confirm('是否确认删除').then(function () {
          return delPickup(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("删除成功");
          this.cancel();
        }).catch(() => { });
      } else {
        this.$modal.msgError("操作失败,该拣货单已创建出库单");
      }
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('sale/pickup/export', {
        ...this.queryParams
      }, `demand_${new Date().getTime()}.xlsx`)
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
      for (var i = 0; i < this.form.customerCode.length; i++) {
        if (this.form.customerCode[i] == ')') {
          index = i;
        }
      }
      this.queryParams.customerCode = this.form.customerCode.slice(1, index)
      EchoCreator(this.queryParams).then(response => {
        this.Remark=response.data.remark;
        this.niackName=response.data.createBy;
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
