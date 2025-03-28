<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="拣货单NO" prop="pickupCode" label-width="80px">
        <el-input v-model="queryParams.pickupCode" placeholder="请输入拣货单NO" clearable @keyup.enter.native="handleQuery" />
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

    <!-- <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled>导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->

    <el-table v-loading="loading" :data="pickupList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="拣货单号" align="center" prop="pickupCode" width="180">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.pickupCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="客户NO " align="center" prop="customerCode" />
      <el-table-column label="客户名称 " align="center" prop="tbCustomer.customerName" />
      <el-table-column label="srm订单号 " align="center" prop="srmEsPoNumber" />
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
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-printer" size="mini" @click="submitForm1" >打印</el-button>
          <!-- <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="拣货单NO" prop="pickupCode" label-width="120px">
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
              <el-date-picker clearable disabled v-model="form.pickupTime" type="date" value-format="yyyy-MM-dd"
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
            </el-form-item>
          </el-col>
        </el-row>

        <el-table border :data="form.saleList" v-loading="loadingDetail" height="300"
         >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="本次拣货" align="center" key="pickupNum" prop="pickupNum" :show-overflow-tooltip="true" min-width="80px">
          </el-table-column>
          <el-table-column label="推荐库位" align="center" key="recommendStorageLocation" prop="recommendStorageLocation" min-width="150px"
            :show-overflow-tooltip="true">
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
<!-- 打印样式style="display:none" -->
<div id="printDiv" style="display:none">
  <table id="printTable" width="750px" height="100px" align="center" style="border-collapse:collapse;" >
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
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">物料名称</th>
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">物料编码</th>
        <th width="10%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">拣货数量</th>
        <th width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">推荐库位</th>
        <th width="30%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">尾数托盘号</th>
      </tr>
  </thead>
  <tbody >
    <tr align="center"  height="25px" valign="middle" v-for="item in this.form.saleList">
      <td width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.materialName}}</td>
      <td width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.materialCode}}</td>
      <td width="10%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.pickupNum}}</td>
      <td width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;">{{item.recommendStorageLocation}}</td>
      <td v-if="item.materialCode.startsWith('TP')" width="30%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;" v-html="form.remark"/>
      <td v-else width="30%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"/>
    </tr>
    <tr v-if="form.saleList.length % printRowNum != 0" align="center"  height="25px" valign="middle" v-for="indx of (printRowNum - this.form.saleList.length % printRowNum)">
      <td width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td width="10%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td width="20%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
      <td width="30%" align="center" style="padding-left:10px;border:1px solid black;font-size: 12px;"></td>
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
import { listpickup, getpickup,EchoCreator } from "@/api/system/sale/pickup";
import { getLodop } from '@/api/system/LodopFuncs'
import QRCode from 'qrcodejs2'
import editTable from '../../../../tool/gen/editTable.vue';
export default {
  components: { editTable },
  name: "PickupQuery",
  dicts: ['sys_normal_disable', 'sales_approval_status', 'sale_order_type', 'tb_pickup_status'],
  data() {
    return {
      //打印行数
      printRowNum: 10,
      Remark:null,
      niackName:null,
      logo: logoImg,
      dateRange: [],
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
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        pickupCode: null,
        status: 0,
      },
            // 表单校验
            rules: {

      },
      // 表单参数
      form: {
        saleList: [],
        multipleSelection: [],
        saleOrderCode: null,
      },

    };
  },
  created() {
    this.getList();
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
    /** 点击拣货单号 */
    handleUpdate(row) {
      this.reset();
      this.open = true;
      this.title = "拣货单详情";
      const id = row.id || this.ids
      this.currentDataId = id;
      this.billStatus = row.billStatus;
      getpickup(id).then(response => {
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
        this.form.srmEsPoNumber = response.data.srmEsPoNumber;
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
            this.EchoCreator();
         }
        }
        this.form.saleList = b;
         b=[];
        this.loadingDetail = false;
      });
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
		              //LODOP.SET_PRINTER_INDEX(-1);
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

          }

  }
};
</script>
