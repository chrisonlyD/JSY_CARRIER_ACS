<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="送货单NO" prop="deliveryCode" label-width="80px">
        <el-input
          v-model="queryParams.deliveryCode"
          placeholder="请输入送货单NO"
          clearable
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

    <!-- <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-circle-check"
          size="mini"
          @click="handleAdd"
          :disabled="multiple"
        >批量收货确认</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->

    <el-table v-loading="loading" :data="deliveryList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="送货单NO" align="center" prop="deliveryCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.deliveryCode }}</a>
        </template>
        </el-table-column>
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
<!-- 添加或修改生成送货单对话框 -->
<el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-circle-check" size="mini" @click="submitForm1" :disabled="multiple1" :loading="arrivalLoading">到货确认</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="submitForm1">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单NO" prop="deliveryCode" label-width="120px">
              <el-input v-model="form.deliveryCode" disabled style="width:240px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="送货日期" prop="deliveryTime" label-width="120px">
              <el-date-picker clearable v-model="form.deliveryTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择送货日期" style="width:240px" :disabled="disabledFalg">
              </el-date-picker>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单位" prop="deliveryCustomerCode" label-width="120px">
            <el-input v-model="form.deliveryCustomerCode" placeholder="请输入送货单位" style="width:240px" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货单位" prop="receiveCustomerCode" label-width="120px">
              <el-input v-model="form.receiveCustomerCode" placeholder="请输入收货单位" style="width:240px" disabled/>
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
          <el-col :span="24">
            <el-form-item label="描述" prop="billDesc" label-width="120px">
              <el-input v-model="form.billDesc" placeholder="请输入内容" resize="none" style="width:240px" :disabled="disabledFalg"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="form.deliveryList1" v-loading="loadingDetail" height="300" >
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" width="300"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
            :show-overflow-tooltip="true" />
          <el-table-column label="送货数量" align="center" key="deliveryNum" prop="deliveryNum" :show-overflow-tooltip="true"/>
          <el-table-column label="订单NO" align="center" key="saleOrderCode" prop="saleOrderCode" :show-overflow-tooltip="true"/>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 批量审核 -->
<el-dialog center :title="title1" :visible.sync="open1" width="75%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel1" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-circle-check" size="mini" @click="submitForm" >收货确认</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open1 = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
        <el-table border :data="venifyList" v-loading="loading1" height="500" >
          <el-table-column label="送货单NO" align="center" prop="deliveryCode" ></el-table-column>
          <el-table-column label="订单NO" align="center" key="tbDeliveryDetailPos[0].saleOrderCode" prop="tbDeliveryDetailPos[0].saleOrderCode" :show-overflow-tooltip="true"/>
          <el-table-column label="物料NO" align="center"  prop="tbDeliveryDetailPos[0].materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" prop="tbDeliveryDetailPos[0].materialName"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="tbDeliveryDetailPos[0].materialSpecification" prop="tbDeliveryDetailPos[0].materialSpecification"
            :show-overflow-tooltip="true" />
          <el-table-column label="送货数量" align="center" key="tbDeliveryDetailPos[0].deliveryNum" prop="tbDeliveryDetailPos[0].deliveryNum" :show-overflow-tooltip="true"/>
          <el-table-column label="收货单位" align="center" key="receiveCustomerCode" prop="receiveCustomerCode" :show-overflow-tooltip="true"/>
          <el-table-column label="送货日期" align="center" key="deliveryTime" prop="deliveryTime" :show-overflow-tooltip="true"/>
          <el-table-column label="运输车辆" align="center" key="pickupMan" prop="pickupMan" :show-overflow-tooltip="true"/>
        </el-table>
        <pagination
      v-show="total1>0"
      :total="total1"
      :page.sync="queryParams1.pageNum"
      :limit.sync="queryParams1.pageSize"
      @pagination="handleVerify"
    />
    </el-dialog>
  </div>
</template>

<script>
import { listverify,getDelivery,getVerify,submitArrivalConfirmation} from "@/api/system/logistics/outbound/delivery";
import {getStatistics } from "@/api/system/webSocket";
import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";
export default {
  name: "ArrivalConfirmation",
  dicts: ['delivery_status'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_arrivalConfirmation',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      a:[],
      idss:[],
      venifyList:[],
      disabledFalg:false,
      pickupManList:[],
      deliveryDizhi:[],
      dateRange: [],
      // 遮罩层
      loading: true,
      loadingDetail:true,
      loading1:true,
      arrivalLoading:false,//到货确认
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
      total1: 0,
      // 生成送货单表格数据
      deliveryList: [],
      // 弹出层标题
      title: "",
      title1: "",
      // 是否显示弹出层
      open: false,
      open1: false,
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
        billStatus: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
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
    /** 查询生成送货单列表 */
    getList() {
      this.loading = true;
      listverify(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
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
      this.disabledFalg=false;
    },
    // 取消按钮
    cancel1() {
      this.open1 = false;
      this.reset();
      //释放单据号
      this.releaseClash();
      this.venifyList=[];
      this.queryParams1.idss=[];
      this.idss=[];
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
        deliveryCodes:[],
        venifyList:[]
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
      this.deliveryDizhi=selection
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 批量审核 */
    handleAdd() {
      this.reset();
      for(let i=0;i<this.deliveryDizhi.length;i++){
       this.idss.push(this.deliveryDizhi[i].id);
       this.form.deliveryCodes.push(this.deliveryDizhi[i].deliveryCode);
       if(this.deliveryDizhi[i].billStatus!=1){
        this.$modal.msgError("操作失败,送货单已收货");
        return;
       }
      }
      this.open1 = true;
      this.loading1=true;
      this.handleVerify();
      this.loading1=false;
      this.title1 = "送货单收货详情";
    },
    //批量审核列表
    handleVerify(){
      this.queryParams1.idss= this.idss+'';
      getVerify(this.queryParams1).then(response => {
          this.loading1 = true;
          for(let i=0; i<response.rows.length;i++){
            response.rows[i].receiveCustomerCode="("+response.rows[i].receiveCustomerCode+")"+response.rows[i].customerName
        }
          this.venifyList=response.rows;
          this.total1 = response.total;
          this.loading1 = false;

      });
    },

    /** 点击送货单 */
    async handleUpdate(row) {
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
      this.disabledFalg=true;
      this.reset();
      this.a=[row.deliveryCode];
      const id = row.id || this.ids
      getDelivery(id).then(response => {
        this.loadingDetail=true;
        this.form = response.data;
        this.form.deliveryList1=response.data.tbDeliveryDetailPos;
        // this.form.pickupMan="("+response.data.pickupMan+")"+response.data.tbTrucks[0].truckBrand+response.data.tbTrucks[0].truckSize;
        this.form.receiveCustomerCode="("+response.data.receiveCustomerCode+")"+response.data.customerName;
        this.open = true;
        this.title = "送货单到货确认";
        this.loadingDetail=false;
      });
      if(row.billStatus==1){
        this.multiple1=false;
      }
    },
    /** 提交按钮 */
    submitForm() {
      let index = null;
      for (var i = 0; i < this.form.receiveCustomerCode.length; i++) {
        if (this.form.receiveCustomerCode[i] == ')') {
          index = i;
        }
      }
      this.form.receiveCustomerCode = this.form.receiveCustomerCode.slice(1, index);
      submitArrivalConfirmation(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.open1 = false;
              this.getList();
              getStatistics().then(response => {
			      });
            });
    },

    /** 到货确认提交按钮 */
    submitForm1() {
      let index = null;
      for (var i = 0; i < this.form.receiveCustomerCode.length; i++) {
        if (this.form.receiveCustomerCode[i] == ')') {
          index = i;
        }
      }
      this.form.receiveCustomerCode = this.form.receiveCustomerCode.slice(1, index);
      this.form.deliveryCodes=this.a;   //送货单号
      this.arrivalLoading = true;
      submitArrivalConfirmation(this.form).then(response => {
        this.$modal.msgSuccess("操作成功");
      }).finally(() => {
        this.open = false;
        this.open1 = false;
        this.arrivalLoading = false;
        this.a=[];
        this.getList();
        getStatistics().then(response => {
        });
      });

        // this.$modal.confirm('是否确认收货', {
        //   confirmButtonText: '确定',
        //   cancelButtonText: '取消',
        //   type: 'warning'
        // }).then(() => {
        //   submitArrivalConfirmation(this.form).then(response => {
        //       this.$modal.msgSuccess("操作成功");
        //       this.open = false;
        //       this.open1 = false;
        //       this.a=[];
        //       this.getList();
        //       getStatistics().then(response => {
			  //       });
        //     });
        // }).catch(() => {
        // });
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
